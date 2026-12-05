import { parseDay, parseWhen } from "@/lib/format";
import { isSite, isStatus } from "@/lib/sites";

export type WoundInput = {
  label: string;
  site: string;
  openedOn: Date;
  status: string;
  note: string;
  photoFilename: string;
};

export type MeasureInput = {
  woundId: string;
  mm: number;
  note: string;
  recordedOn: Date;
  photoFilename: string;
};

export function parseFilename(value: FormDataEntryValue | null): { ok: true; value: string } | { ok: false; error: string } {
  const text = String(value || "").trim();
  if (!text) return { ok: true, value: "" };
  if (text.length > 120) return { ok: false, error: "Keep the filename note under 120 characters." };
  if (/[\\/]/.test(text) || text.includes("..")) {
    return { ok: false, error: "Enter a filename only. Measure Note does not store a folder path or an uploaded file." };
  }
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*\.[A-Za-z0-9]+$/.test(text)) {
    return { ok: false, error: "Use a filename such as left-shin-02.jpg. The picture itself is not uploaded." };
  }
  return { ok: true, value: text };
}

export function parseWound(formData: FormData): { ok: true; data: WoundInput } | { ok: false; error: string } {
  const label = cleanText(formData.get("label"), 80);
  const site = String(formData.get("site") || "");
  const openedOn = parseDay(String(formData.get("openedOn") || ""));
  const status = String(formData.get("status") || "");
  const note = cleanText(formData.get("note"), 800);
  const filename = parseFilename(formData.get("photoFilename"));

  if (label.length < 2) return { ok: false, error: "Name the notebook with at least two characters." };
  if (!isSite(site)) return { ok: false, error: "Choose a site word." };
  if (!openedOn) return { ok: false, error: "Enter the date logging started." };
  if (openedOn.getTime() > Date.now() + 24 * 60 * 60 * 1000) {
    return { ok: false, error: "The start date cannot be in the future." };
  }
  if (!isStatus(status)) return { ok: false, error: "Choose whether logging is still open, paused, or closed." };
  if (!filename.ok) return filename;
  return { ok: true, data: { label, site, openedOn, status, note, photoFilename: filename.value } };
}

export function parseMeasure(formData: FormData): { ok: true; data: MeasureInput } | { ok: false; error: string } {
  const woundId = String(formData.get("woundId") || "");
  const raw = String(formData.get("mm") || "").trim();
  const note = cleanText(formData.get("note"), 500);
  const recordedOn = parseWhen(String(formData.get("recordedOn") || ""));
  const filename = parseFilename(formData.get("photoFilename"));

  if (!woundId) return { ok: false, error: "Choose a wound notebook." };
  if (!/^\d+$/.test(raw)) return { ok: false, error: "Enter the length in whole millimeters." };
  const mm = Number(raw);
  if (mm < 1 || mm > 500) return { ok: false, error: "Measure Note stores lengths from 1 to 500 mm." };
  if (!recordedOn) return { ok: false, error: "Enter the date and time of this length." };
  if (recordedOn.getTime() > Date.now() + 2 * 60 * 1000) {
    return { ok: false, error: "The time cannot be in the future." };
  }
  if (!filename.ok) return filename;
  return { ok: true, data: { woundId, mm, note, recordedOn, photoFilename: filename.value } };
}

export function cleanEmail(value: FormDataEntryValue | null) {
  return String(value || "").trim().toLowerCase();
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

export function cleanText(value: FormDataEntryValue | null, max: number) {
  return String(value || "").trim().slice(0, max);
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "note";
}

export function safeNext(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return "/dashboard";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/dashboard";
  return value;
}
