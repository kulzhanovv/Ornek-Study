/** Parse a decimal, scientific notation or a fraction without evaluating code. */
export function parseNumericAnswer(raw: string): number | null {
  const normalized = raw.trim().replaceAll("−", "-").replaceAll(",", ".");
  if (!normalized || normalized.length > 128) return null;

  const numberPattern = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
  const parts = normalized.split("/").map((part) => part.trim());
  if (parts.length > 2 || parts.some((part) => !numberPattern.test(part)))
    return null;

  const numerator = Number(parts[0]);
  const denominator = parts.length === 2 ? Number(parts[1]) : 1;
  if (
    !Number.isFinite(numerator) ||
    !Number.isFinite(denominator) ||
    denominator === 0
  )
    return null;

  const value = numerator / denominator;
  return Number.isFinite(value) ? value : null;
}

export function isCorrectAnswer(raw: string, expected: number): boolean {
  const actual = parseNumericAnswer(raw);
  return (
    actual !== null &&
    Number.isFinite(expected) &&
    Math.abs(actual - expected) <= 1e-6 * Math.max(1, Math.abs(expected))
  );
}
