export function parseDurationYears(course) {
  if (!course || typeof course !== "object") return 4;

  const numeric = Number(course.durationYears);
  if (Number.isFinite(numeric) && numeric >= 1 && numeric <= 10) {
    return Math.round(numeric);
  }

  const rawText = String(course.duration || "").toLowerCase();
  const yearMatch = rawText.match(/(\d+)\s*year/);
  if (yearMatch) {
    const parsed = Number(yearMatch[1]);
    if (parsed >= 1 && parsed <= 10) return parsed;
  }

  const semMatch = rawText.match(/(\d+)\s*(sem|trimester|term|quarter)/);
  if (semMatch) {
    const count = Number(semMatch[1]);
    const perYr = Number(course.termsPerYear) || 2;
    if (count >= 1) return Math.max(1, Math.ceil(count / perYr));
  }

  return 4;
}

export function buildSemesterOptions(
  durationYears = 4,
  termsPerYear = 2,
  termLabel = "Semester",
) {
  const years = Math.max(1, Math.min(10, Number(durationYears) || 4));
  const perYear = Math.max(1, Math.min(6, Number(termsPerYear) || 2));
  const label = String(termLabel || "Semester").trim() || "Semester";
  const totalTerms = years * perYear;
  const list = [];

  for (let t = 1; t <= totalTerms; t += 1) {
    const yearNum = Math.ceil(t / perYear);
    list.push({
      value: `${label} ${t}`,
      label: `${label} ${t} (Year ${yearNum} of ${years})`,
    });
  }

  return list;
}

/**
 * Safely normalizes a module entry whether it's a legacy string
 * ("Data Structures") or a new object ({ title: "Data Structures", credits: 15 }).
 */
export function normalizeModuleItem(mod) {
  if (typeof mod === "string") {
    return { title: mod, credits: "" };
  }
  return {
    title: mod?.title ?? mod?.name ?? "",
    credits: mod?.credits ?? "",
  };
}

export function getTermTotalCredits(modules = []) {
  if (!Array.isArray(modules)) return 0;
  return modules.reduce((sum, mod) => {
    const val = Number(normalizeModuleItem(mod).credits);
    return sum + (Number.isFinite(val) && val > 0 ? val : 0);
  }, 0);
}

export function getYearTotalCredits(terms = []) {
  if (!Array.isArray(terms)) return 0;
  return terms.reduce(
    (sum, t) => sum + getTermTotalCredits(t?.modules || []),
    0,
  );
}

/**
 * Dynamically maps ANY duration (1..10 years) and ANY termsPerYear (1..6)
 * into Year -> Terms (Semesters, Trimesters, Quarters, etc.).
 * Backwards-compatible with legacy `{ year, modules: [] }` blocks.
 */
export function normalizeCurriculumByYear(
  courseOrSemesters,
  durationYears,
  termsPerYearOverride,
  termLabelOverride,
) {
  const isCourseObj =
    courseOrSemesters &&
    typeof courseOrSemesters === "object" &&
    !Array.isArray(courseOrSemesters);

  const rawSemesters = isCourseObj
    ? Array.isArray(courseOrSemesters.semesters)
      ? courseOrSemesters.semesters
      : []
    : Array.isArray(courseOrSemesters)
      ? courseOrSemesters
      : [];

  const targetYears = Math.max(
    1,
    Math.min(
      10,
      Number(durationYears) ||
        (isCourseObj
          ? parseDurationYears(courseOrSemesters)
          : rawSemesters.length || 3),
    ),
  );

  const perYear = Math.max(
    1,
    Math.min(
      6,
      Number(termsPerYearOverride) ||
        (isCourseObj ? Number(courseOrSemesters.termsPerYear) : 0) ||
        2,
    ),
  );

  const label =
    String(
      termLabelOverride ||
        (isCourseObj ? courseOrSemesters.termLabel : "") ||
        "Semester",
    ).trim() || "Semester";

  const count = Math.max(rawSemesters.length, targetYears);
  const result = [];
  let runningTermNum = 1;

  for (let i = 0; i < count; i += 1) {
    const existing = rawSemesters[i] || {};
    const yearNum = i + 1;
    const yearLabel =
      String(existing.year || "").trim() || `Year ${yearNum} • Core Curriculum`;

    if (Array.isArray(existing.terms) && existing.terms.length > 0) {
      const terms = existing.terms.map((t) => {
        const name = String(t?.semester || `${label} ${runningTermNum}`).trim();
        runningTermNum += 1;
        return {
          semester: name,
          modules: Array.isArray(t?.modules) ? t.modules : [],
        };
      });
      result.push({ year: yearLabel, terms });
    } else {
      const legacyMods = Array.isArray(existing.modules)
        ? existing.modules
        : [];
      const chunkSize = Math.ceil(legacyMods.length / perYear) || 0;
      const terms = [];

      for (let t = 0; t < perYear; t += 1) {
        const start = t * chunkSize;
        terms.push({
          semester: `${label} ${runningTermNum}`,
          modules:
            chunkSize > 0 ? legacyMods.slice(start, start + chunkSize) : [],
        });
        runningTermNum += 1;
      }
      result.push({ year: yearLabel, terms });
    }
  }

  return result;
}
