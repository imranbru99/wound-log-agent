"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canEditWound, canWriteAllWounds, canWriteWounds, resolveOwnerId } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { enqueueWoundCompare, processDueJobs } from "@/lib/jobs";
import type { FormState } from "@/lib/types";
import { parseWound } from "@/lib/validators";
import { requireUser } from "@/server/session";

function refresh() {
  revalidatePath("/dashboard");
  revalidatePath("/wounds");
  revalidatePath("/measures");
  revalidatePath("/compare-board");
  revalidatePath("/timeline");
  revalidatePath("/sites");
  revalidatePath("/filenames");
  revalidatePath("/today");
  revalidatePath("/admin");
  revalidatePath("/admin/wounds");
  revalidatePath("/admin/measures");
}

function officeFlag(formData: FormData) {
  return formData.get("office") === "1";
}

export async function saveWound(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  if (!canWriteWounds(actor)) return { error: "Your role cannot edit wound notebooks." };

  const parsed = parseWound(formData);
  if (!parsed.ok) return { error: parsed.error };

  const id = String(formData.get("id") || "");
  const office = officeFlag(formData);
  const ownerId = await resolveOwnerId(actor, String(formData.get("ownerId") || ""));
  if (!ownerId) return { error: "Choose a person who has an active account." };

  if (id) {
    const existing = await prisma.wound.findUnique({ where: { id } });
    if (!existing) return { error: "That notebook is no longer here." };
    if (!canEditWound(actor, existing.userId)) return { error: "You can edit only your own notebooks." };
    const userId = canWriteAllWounds(actor) ? ownerId : existing.userId;
    await prisma.wound.update({ where: { id }, data: { ...parsed.data, userId } });
    await writeAudit(actor.id, "wound.update", "Wound", id, `Updated ${parsed.data.label}.`);
    if (userId !== existing.userId) {
      await prisma.measure.updateMany({ where: { woundId: id }, data: { userId } });
      await enqueueWoundCompare(actor.id, { woundId: id });
      await processDueJobs();
    }
    refresh();
    redirect(`${office ? "/admin/wounds" : "/wounds"}/${id}?saved=1`);
  }

  const created = await prisma.wound.create({
    data: { ...parsed.data, userId: ownerId },
  });
  await writeAudit(actor.id, "wound.create", "Wound", created.id, `Opened ${parsed.data.label}.`);
  refresh();
  redirect(`${office ? "/admin/wounds" : "/wounds"}/${created.id}?saved=1`);
}

export async function deleteWound(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const office = officeFlag(formData);
  const list = office ? "/admin/wounds" : "/wounds";
  if (formData.get("confirm") !== "on") redirect(`${list}/${id}?error=confirm`);
  const existing = await prisma.wound.findUnique({ where: { id } });
  if (!existing) redirect(list);
  if (!canEditWound(actor, existing.userId)) redirect("/forbidden");
  await prisma.wound.delete({ where: { id } });
  await writeAudit(actor.id, "wound.delete", "Wound", id, `Removed ${existing.label}.`);
  refresh();
  redirect(`${list}?saved=1`);
}
