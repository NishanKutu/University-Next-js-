export function calculateInternalSplit({
  hasPractical = false,
  internalMarks = 0,
  practicalMarks = 0,
}) {
  const rawInternal = Math.max(0, Math.min(100, Number(internalMarks) || 0));
  const rawPractical = hasPractical
    ? Math.max(0, Math.min(100, Number(practicalMarks) || 0))
    : 0;

  const internalScaled = hasPractical
    ? Number(((rawInternal / 100) * 25).toFixed(2))
    : Number(((rawInternal / 100) * 50).toFixed(2));

  const practicalScaled = hasPractical
    ? Number(((rawPractical / 100) * 25).toFixed(2))
    : 0;

  const totalInternalMarks = Number(
    Math.min(50, internalScaled + practicalScaled).toFixed(2),
  );

  return {
    internalMarks: rawInternal,
    practicalMarks: rawPractical,
    internalScaled,
    practicalScaled,
    totalInternalMarks,
  };
}

export function calculateGradeFromPercentage(pct) {
  if (pct >= 90) return { letterGrade: "A+", gradePoint: 4.0 };
  if (pct >= 85) return { letterGrade: "A", gradePoint: 3.7 };
  if (pct >= 80) return { letterGrade: "A-", gradePoint: 3.5 };
  if (pct >= 75) return { letterGrade: "B+", gradePoint: 3.3 };
  if (pct >= 70) return { letterGrade: "B", gradePoint: 3.0 };
  if (pct >= 65) return { letterGrade: "B-", gradePoint: 2.7 };
  if (pct >= 60) return { letterGrade: "C+", gradePoint: 2.3 };
  if (pct >= 55) return { letterGrade: "C", gradePoint: 2.0 };
  if (pct >= 50) return { letterGrade: "C-", gradePoint: 1.7 };
  if (pct >= 45) return { letterGrade: "D+", gradePoint: 1.3 };
  if (pct >= 40) return { letterGrade: "D", gradePoint: 1.0 };
  return { letterGrade: "F", gradePoint: 0.0 };
}

export function normalizeBoardMarks(value) {
  if (value === "" || value === null || value === undefined) return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const trimmed = String(value).trim();
  if (!trimmed) return null;
  const asNum = Number(trimmed);
  return Number.isFinite(asNum) && /^-?\d+(\.\d+)?$/.test(trimmed)
    ? asNum
    : trimmed;
}
