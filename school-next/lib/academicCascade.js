// Shared helpers for the CMS-driven Department -> Programme -> Semester -> Section -> Subject cascade.

export function normalizeKey(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export function getDepartments(catalog) {
  if (Array.isArray(catalog?.departments) && catalog.departments.length > 0) {
    return catalog.departments;
  }
  const set = new Set();
  (catalog?.programmes || []).forEach((p) => {
    if (p?.department) set.add(p.department);
  });
  return Array.from(set);
}

export function getProgrammes(catalog, department = "") {
  const list = Array.isArray(catalog?.programmes) ? catalog.programmes : [];
  const key = normalizeKey(department);
  if (!key) return list;
  return list.filter((p) => normalizeKey(p.department) === key);
}

export function getSemesters(programme) {
  const semesters = Array.isArray(programme?.semesters)
    ? programme.semesters
    : [];
  return semesters.filter((s) => s && String(s.semester || "").trim());
}

export function getSemesterOptions(catalog, department = "", programmeTitle = "") {
  let programmes = getProgrammes(catalog, department);
  if (programmeTitle) {
    const key = normalizeKey(programmeTitle);
    const matched = programmes.filter(
      (p) => normalizeKey(p.title) === key || normalizeKey(p.code) === key,
    );
    if (matched.length > 0) programmes = matched;
  }
  const set = new Set();
  programmes.forEach((p) => {
    getSemesters(p).forEach((s) => set.add(String(s.semester).trim()));
  });
  return Array.from(set);
}

export function getSubjects(programme, semester = "") {
  if (!programme) return [];
  const semesterKey = normalizeKey(semester);
  const seen = new Set();
  const subjects = [];
  getSemesters(programme).forEach((term) => {
    if (semesterKey && normalizeKey(term.semester) !== semesterKey) return;
    (term.subjects || []).forEach((subject) => {
      const code = subject?.code || subject?.subjectCode;
      if (!code || seen.has(code)) return;
      seen.add(code);
      subjects.push({
        ...subject,
        code,
        subjectCode: code,
        semester: term.semester,
      });
    });
  });
  return subjects;
}

export function findSubject(programme, semester = "", subjectCode = "") {
  const key = normalizeKey(subjectCode);
  if (!key) return null;
  return (
    getSubjects(programme, semester).find(
      (s) => normalizeKey(s.code) === key,
    ) || null
  );
}

export function programmeLabel(programme) {
  if (!programme) return "";
  const code = String(programme.code || "").trim();
  const title = String(programme.title || "").trim();
  if (code && title && normalizeKey(code) !== normalizeKey(title)) {
    return `${code} — ${title}`;
  }
  return title || code;
}

export function subjectLabel(subject) {
  if (!subject) return "";
  const code = String(subject.code || subject.subjectCode || "").trim();
  const title = String(subject.title || subject.subjectTitle || "").trim();
  if (code && title) return `${code} — ${title}`;
  return title || code;
}
