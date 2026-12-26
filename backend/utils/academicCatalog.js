import PageContent from "../models/PageContent.js";
import SiteSettings from "../models/SiteSettings.js";
import User from "../models/User.js";
import AcademicRecord from "../models/student/AcademicRecord.js";

const DEFAULT_ACADEMIC_SECTIONS = [
  "Section A",
  "Section B",
  "Section C",
  "Section D",
];

function normalizeText(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

// Scoped matching. Empty / "All" / "General" targets match everything.
export function matchesScope(targetVal = "All", scopedVal = "") {
  const target = normalizeText(targetVal);
  if (!target || target === "all" || target === "general") return true;
  const current = normalizeText(scopedVal);
  if (!current) return true;
  return (
    current === target || current.includes(target) || target.includes(current)
  );
}

// Section matching. Empty / "All" / "General" targets match every student.
// A section-specific target does NOT match a student with no section.
export function matchesSectionScope(targetVal = "All", scopedVal = "") {
  const target = normalizeText(targetVal);
  if (!target || target === "all" || target === "general") return true;
  const current = normalizeText(scopedVal);
  if (!current) return false;
  return (
    current === target || current.includes(target) || target.includes(current)
  );
}

// Stable subject code derived from a CMS module title (modules have no code field).
// Example: "Data Structures" -> "DAST", "Mathematics" -> "MATHEMA".
function deriveSubjectCode(title) {
  const words = String(title || "").match(/[A-Za-z0-9]+/g) || [];
  if (words.length === 0) return "SUBJECT";
  if (words.length === 1) return words[0].slice(0, 8).toUpperCase();
  const code = words
    .map((w) => w.slice(0, 2))
    .join("")
    .toUpperCase()
    .slice(0, 10);
  return code || "SUBJECT";
}

function cleanSubjectCode(value) {
  return String(value || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "-");
}

function normalizeModuleEntry(m) {
  if (typeof m === "string") {
    const title = m.trim();
    const code = deriveSubjectCode(title);
    return {
      title,
      credits: null,
      code,
      subjectCode: code,
      subjectTitle: title,
    };
  }
  const title = String(m?.title || m?.name || "").trim();
  const parsedCredits = Number(m?.credits);
  const credits =
    Number.isFinite(parsedCredits) && parsedCredits > 0 ? parsedCredits : null;
  const explicitCode = cleanSubjectCode(
    m?.code || m?.subjectCode || m?.courseCode || "",
  );
  const code = explicitCode || deriveSubjectCode(title);
  return {
    title,
    credits,
    code,
    subjectCode: code,
    subjectTitle: title,
  };
}

// Extract Year -> Terms -> Modules (with credits + stable subject codes).
// Keeps the legacy `items` array for backwards compatibility.
function extractProgrammeModules(course) {
  if (!course || typeof course !== "object") return [];

  const groups = Array.isArray(course.semesters)
    ? course.semesters
    : Array.isArray(course.curriculum)
      ? course.curriculum
      : Array.isArray(course.years)
        ? course.years
        : [];

  let rawGroups = [];

  if (groups.length > 0) {
    rawGroups = groups.map((grp, idx) => {
      const groupTitle =
        grp.year ||
        grp.yearLabel ||
        grp.semesterLabel ||
        grp.title ||
        grp.name ||
        `Year ${idx + 1}`;

      // New Year -> Terms -> Modules structure
      if (Array.isArray(grp.terms) && grp.terms.length > 0) {
        const terms = grp.terms.map((term, tIdx) => {
          const modules = Array.isArray(term?.modules)
            ? term.modules.map(normalizeModuleEntry).filter((m) => m.title)
            : [];
          return {
            semester: term?.semester || `Term ${tIdx + 1}`,
            modules,
            totalCredits: modules.reduce((sum, m) => sum + (m.credits || 0), 0),
          };
        });

        const modules = terms.flatMap((t) => t.modules);
        return {
          groupTitle,
          terms,
          modules,
          totalCredits: terms.reduce((sum, t) => sum + t.totalCredits, 0),
        };
      }

      // Legacy flat modules array
      const modules = Array.isArray(grp.modules)
        ? grp.modules.map(normalizeModuleEntry).filter((m) => m.title)
        : [];

      return {
        groupTitle,
        terms: [],
        modules,
        totalCredits: modules.reduce((sum, m) => sum + (m.credits || 0), 0),
      };
    });
  } else if (Array.isArray(course.modules) && course.modules.length > 0) {
    const modules = course.modules
      .map(normalizeModuleEntry)
      .filter((m) => m.title);
    rawGroups = [
      {
        groupTitle: "Core Modules",
        terms: [],
        modules,
        totalCredits: modules.reduce((sum, m) => sum + (m.credits || 0), 0),
      },
    ];
  }

  // Assign unique codes inside the programme when two titles derive the same code.
  const used = new Map();
  const uniquify = (mod) => {
    const base = mod.subjectCode || mod.code || deriveSubjectCode(mod.title);
    const count = (used.get(base) || 0) + 1;
    used.set(base, count);
    const code = count === 1 ? base : `${base}-${count}`;
    return { ...mod, code, subjectCode: code };
  };

  return rawGroups.map((grp) => {
    const terms = grp.terms.map((term) => {
      const modules = term.modules.map(uniquify);
      return {
        ...term,
        modules,
        totalCredits: modules.reduce((sum, m) => sum + (m.credits || 0), 0),
      };
    });
    const modules =
      terms.length > 0 ? terms.flatMap((t) => t.modules) : grp.modules.map(uniquify);
    return {
      groupTitle: grp.groupTitle,
      terms,
      modules,
      items: modules.map((m) => m.title),
      totalCredits: modules.reduce((sum, m) => sum + (m.credits || 0), 0),
    };
  });
}

function normalizeCourse(raw) {
  if (!raw || typeof raw !== "object") return null;
  const title = String(raw.title || raw.name || "").trim();
  const code = cleanSubjectCode(
    raw.code || raw.courseCode || raw.slug || title,
  );
  const department = String(
    raw.department || raw.school || raw.faculty || "",
  ).trim();
  const extractedCurriculum = extractProgrammeModules(raw);

  return {
    ...raw,
    id: raw.id || raw._id || raw.slug || code,
    slug:
      raw.slug ||
      normalizeText(title).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") ||
      code,
    code,
    title,
    department,
    durationYears: Number(raw.durationYears) || 4,
    termLabel: String(raw.termLabel || "Semester").trim() || "Semester",
    termsPerYear: Number(raw.termsPerYear) || 2,
    extractedCurriculum,
  };
}

export async function getCoursesCatalog() {
  const coursesPage = await PageContent.findOne({ slug: "courses" });
  const rawData = coursesPage?.data || {};

  const rawList = Array.isArray(rawData.courses)
    ? rawData.courses
    : Array.isArray(rawData.programmes)
      ? rawData.programmes
      : [];

  const published = rawList.filter((c) => c && c.enabled !== false);
  const courses = published.map(normalizeCourse).filter(Boolean);
  const departments = Array.from(
    new Set(courses.map((c) => c.department).filter(Boolean)),
  );

  return { rawCourses: published, courses, departments };
}

export function findProgramme(courses = [], { department = "", programme = "" } = {}) {
  const programmeKey = normalizeText(programme);
  if (!programmeKey) return null;

  const inDepartment = department
    ? courses.filter((c) => matchesScope(department, c.department))
    : courses;

  const candidates = inDepartment.length > 0 ? inDepartment : courses;

  return (
    candidates.find((c) => {
      const keys = [c.title, c.code, c.slug, c.id]
        .map(normalizeText)
        .filter(Boolean);
      return keys.includes(programmeKey);
    }) ||
    candidates.find((c) => {
      const keys = [c.title, c.code, c.slug]
        .map(normalizeText)
        .filter(Boolean);
      return keys.some(
        (k) => k.includes(programmeKey) || programmeKey.includes(k),
      );
    }) ||
    null
  );
}

// Subjects for a programme (optionally filtered by semester label).
// Subjects come ONLY from CMS term modules.
export function getProgrammeSubjects(course, semester = "") {
  if (!course) return [];
  const semesterKey = normalizeText(semester);
  const seen = new Set();
  const subjects = [];

  const pushModule = (mod, termSemester) => {
    if (!mod || !mod.title) return;
    const code = mod.subjectCode || mod.code || deriveSubjectCode(mod.title);
    if (seen.has(code)) return;
    seen.add(code);
    subjects.push({
      code,
      subjectCode: code,
      title: mod.title,
      subjectTitle: mod.title,
      credits: mod.credits ?? null,
      semester: termSemester,
    });
  };

  const groups = course.extractedCurriculum || [];

  if (semesterKey) {
    const allTerms = groups.flatMap((grp) => grp.terms || []);
    const matchingTerms = allTerms.filter(
      (term) => normalizeText(term.semester) === semesterKey,
    );
    for (const term of matchingTerms) {
      for (const mod of term.modules || []) pushModule(mod, term.semester);
    }
    return subjects;
  }

  for (const grp of groups) {
    for (const term of grp.terms || []) {
      for (const mod of term.modules || []) pushModule(mod, term.semester);
    }
    if (!grp.terms || grp.terms.length === 0) {
      for (const mod of grp.modules || []) pushModule(mod, "");
    }
  }

  return subjects;
}

export function resolveSubject(course, { semester = "", subjectCode = "", subjectTitle = "" } = {}) {
  const subjects = getProgrammeSubjects(course, semester);
  const codeKey = normalizeText(subjectCode);
  const titleKey = normalizeText(subjectTitle);

  if (codeKey) {
    const byCode = subjects.find(
      (s) => normalizeText(s.code) === codeKey || normalizeText(s.subjectCode) === codeKey,
    );
    if (byCode) return byCode;
  }
  if (titleKey) {
    const byTitle = subjects.find((s) => normalizeText(s.title) === titleKey);
    if (byTitle) return byTitle;
  }
  return null;
}

// Flat cascade tree for frontend Department -> Programme -> Semester -> Subject dropdowns.
export function buildCascadeCatalog(courses = []) {
  const programmes = courses.map((course) => {
    const semesters = [];
    const seen = new Set();

    for (const grp of course.extractedCurriculum || []) {
      for (const term of grp.terms || []) {
        const label = String(term.semester || "").trim();
        const key = normalizeText(label);
        if (!key || seen.has(key)) continue;
        seen.add(key);
        semesters.push({
          semester: label,
          subjects: (term.modules || []).map((m) => ({
            code: m.subjectCode || m.code,
            subjectCode: m.subjectCode || m.code,
            title: m.title,
            subjectTitle: m.title,
            credits: m.credits ?? null,
            semester: label,
          })),
        });
      }
    }

    if (semesters.length === 0) {
      const flat = (course.extractedCurriculum || []).flatMap(
        (g) => g.modules || [],
      );
      const unique = [];
      const flatSeen = new Set();
      for (const m of flat) {
        const code = m.subjectCode || m.code;
        if (!code || flatSeen.has(code)) continue;
        flatSeen.add(code);
        unique.push({
          code,
          subjectCode: code,
          title: m.title,
          subjectTitle: m.title,
          credits: m.credits ?? null,
          semester: "",
        });
      }
      if (unique.length > 0) {
        semesters.push({ semester: "", subjects: unique });
      }
    }

    return {
      id: course.id,
      code: course.code,
      title: course.title,
      slug: course.slug,
      department: course.department,
      durationYears: course.durationYears,
      termLabel: course.termLabel,
      termsPerYear: course.termsPerYear,
      semesters,
    };
  });

  const departments = Array.from(
    new Set(programmes.map((p) => p.department).filter(Boolean)),
  );

  return { departments, programmes };
}

export async function getAcademicSections() {
  const settings = await SiteSettings.findOne({ key: "global" }).select(
    "academicSections",
  );
  return Array.isArray(settings?.academicSections) &&
    settings.academicSections.length > 0
    ? settings.academicSections
    : DEFAULT_ACADEMIC_SECTIONS;
}

function studentMatchesProgramme(studentProgramme, course, rawProgramme) {
  const current = normalizeText(studentProgramme);
  if (!current) return false;

  if (course) {
    const keys = [course.title, course.code, course.slug]
      .map(normalizeText)
      .filter(Boolean);
    if (keys.some((k) => current === k || current.includes(k) || k.includes(current))) {
      return true;
    }
  }

  const raw = normalizeText(rawProgramme);
  if (!raw) return false;
  return current === raw || current.includes(raw) || raw.includes(current);
}

// Resolve the student roster for the cascade filters from CMS data + User records.
export async function getAcademicRoster({
  department = "",
  programme = "",
  semester = "",
  section = "",
  subjectCode = "",
} = {}) {
  const catalog = await getCoursesCatalog();
  const courses = catalog.courses;
  const matchedCourse = findProgramme(courses, { department, programme });

  const subjectList = matchedCourse
    ? getProgrammeSubjects(matchedCourse, semester)
    : [];

  const studentsRaw = await User.find({ role: "student", active: true })
    .select(
      "name email department programme semester section registrationCode subRole active createdAt",
    )
    .sort({ semester: 1, name: 1 });

  const students = studentsRaw.filter((stu) => {
    if (department && !matchesScope(department, stu.department)) return false;
    if (programme && !studentMatchesProgramme(stu.programme, matchedCourse, programme)) {
      return false;
    }
    if (semester && normalizeText(stu.semester) !== normalizeText(semester)) {
      return false;
    }
    if (section && normalizeText(stu.section) !== normalizeText(section)) {
      return false;
    }
    return true;
  });

  const studentIds = students.map((s) => s._id);

  let academicRecords = [];
  if (studentIds.length > 0) {
    const recordQuery = { studentId: { $in: studentIds } };
    if (semester) recordQuery.semester = String(semester).trim();
    if (subjectCode) {
      recordQuery.courseCode = String(subjectCode).trim().toUpperCase();
    }
    academicRecords = await AcademicRecord.find(recordQuery)
      .populate(
        "studentId",
        "name email department programme semester section registrationCode",
      )
      .sort({ semester: 1, courseCode: 1 });
  }

  return {
    catalog: buildCascadeCatalog(courses),
    matchedCourse,
    subjectList,
    students,
    academicRecords,
    sections: await getAcademicSections(),
    department: String(department || "").trim(),
    programme: String(programme || "").trim(),
    semester: String(semester || "").trim(),
    section: String(section || "").trim(),
    subjectCode: String(subjectCode || "").trim().toUpperCase(),
  };
}
