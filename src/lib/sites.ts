export const SITES = [
  { key: "scalp", label: "Scalp" },
  { key: "face", label: "Face" },
  { key: "neck", label: "Neck" },
  { key: "chest", label: "Chest" },
  { key: "abdomen", label: "Abdomen" },
  { key: "back", label: "Back" },
  { key: "arm", label: "Arm" },
  { key: "hand", label: "Hand" },
  { key: "leg", label: "Leg" },
  { key: "foot", label: "Foot" },
  { key: "other", label: "Other" },
] as const;

export type SiteKey = (typeof SITES)[number]["key"];

export function isSite(value: string): value is SiteKey {
  return SITES.some((site) => site.key === value);
}

export function siteLabel(value: string) {
  return SITES.find((site) => site.key === value)?.label ?? value;
}

export const STATUSES = [
  { key: "tracking", label: "Still logging" },
  { key: "paused", label: "Logging paused" },
  { key: "closed", label: "Log closed" },
] as const;

export type StatusKey = (typeof STATUSES)[number]["key"];

export function isStatus(value: string): value is StatusKey {
  return STATUSES.some((status) => status.key === value);
}

export function statusLabel(value: string) {
  return STATUSES.find((status) => status.key === value)?.label ?? value;
}
