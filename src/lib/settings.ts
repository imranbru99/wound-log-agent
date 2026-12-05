import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function compareEnabled() {
  return (await getSetting("compareEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, notebookName] = await Promise.all([
    getSetting("companyName", "Measure Note"),
    getSetting("supportEmail", "hello@measurenote.test"),
    getSetting("notebookName", "Home notebook"),
  ]);
  return { companyName, supportEmail, notebookName };
}
