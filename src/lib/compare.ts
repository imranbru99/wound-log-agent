export const COMPARE_MARKS = ["pending", "first", "larger", "smaller", "steady"] as const;

export type CompareMark = (typeof COMPARE_MARKS)[number];

export const CLINIC_SENTENCE = "Contact your clinic.";

export function isCompareMark(value: string): value is CompareMark {
  return (COMPARE_MARKS as readonly string[]).includes(value);
}

export function compareLabel(mark: string) {
  switch (mark) {
    case "first":
      return "First length";
    case "larger":
      return "Longer than previous";
    case "smaller":
      return "Shorter than previous";
    case "steady":
      return "Same length";
    case "pending":
      return "Waiting for compare";
    default:
      return mark;
  }
}

export function markAgainst(mm: number, previousMm: number | null): CompareMark {
  if (previousMm == null) return "first";
  if (mm > previousMm) return "larger";
  if (mm < previousMm) return "smaller";
  return "steady";
}

export function latestIsLonger(latestMm: number | null | undefined, previousMm: number | null | undefined) {
  return latestMm != null && previousMm != null && latestMm > previousMm;
}
