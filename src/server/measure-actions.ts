"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canEditMeasure, canWriteAllMeasures, canWriteMeasures } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { enqueueWoundCompare, processDueJobs } from "@/lib/jobs";
import type { FormState } from "@/lib/types";
import { parseMeasure } from "@/lib/validators";
import { requireUser } from "@/server/session";

function refresh() {
  revalidatePath("/dashboard");
  revalidatePath("/wounds");
  revalidatePath("/measures");
  revalidatePath("/compare-board");
  revalidatePath("/timeline");
  revalidatePath("/filenames");
  revalidatePath("/today");
  revalidatePath("/notifications");
  revalidatePath("/admin");
  revalidatePath("/admin/wounds");
  revalidatePath("/admin/measures");
  revalidatePath("/admin/jobs");
  revalidatePath("/admin/notifications");
}

function officeFlag(formData: FormData) {
  return formData.get("office") === "1";
}

async function writableWound(actorId: string, woundId: string, allowAny: boolean) {
  const wound = await prisma.wound.findUnique({ where: { id: woundId } });
  if (!wound) return null;
  if (allowAny || wound.userId === actorId) return wound;
  return null;
}

export async function saveMeasure(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  if (!canWriteMeasures(actor)) return { error: "Your role cannot add lengths." };

  const parsed = parseMeasure(formData);
  if (!parsed.ok) return { error: parsed.error };

  const id = String(formData.get("id") || "");
  const office = officeFlag(formData);
  const wound = await writableWound(actor.id, parsed.data.woundId, canWriteAllMeasures(actor));
  if (!wound) return { error: "Choose a wound notebook you can write." };

  if (id) {
    const existing = await prisma.measure.findUnique({ where: { id } });
    if (!existing) return { error: "That length is no longer in the notebook." };
    if (!canEditMeasure(actor, existing.userId)) return { error: "You can edit only your own lengths." };
    await prisma.measure.update({
      where: { id },
      data: {
        ...parsed.data,
        userId: wound.userId,
        compareResult: "pending",
      },
    });
    await writeAudit(actor.id, "measure.update", "Measure", id, `${parsed.data.mm} mm on ${wound.label}.`);
    await enqueueWoundCompare(actor.id, { woundId: wound.id });
    if (existing.woundId !== wound.id) await enqueueWoundCompare(actor.id, { woundId: existing.woundId });
    await processDueJobs();
    refresh();
    redirect(`${office ? "/admin/measures" : "/measures"}/${id}?saved=1`);
  }

  const created = await prisma.measure.create({
    data: {
      ...parsed.data,
      userId: wound.userId,
      compareResult: "pending",
    },
  });
  await writeAudit(actor.id, "measure.create", "Measure", created.id, `${parsed.data.mm} mm on ${wound.label}.`);
  await enqueueWoundCompare(actor.id, { woundId: wound.id });
  await processDueJobs();
  refresh();
  redirect(`${office ? "/admin/measures" : "/measures"}/${created.id}?saved=1`);
}

export async function deleteMeasure(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const office = officeFlag(formData);
  const list = office ? "/admin/measures" : "/measures";
  if (formData.get("confirm") !== "on") redirect(`${list}/${id}?error=confirm`);
  const existing = await prisma.measure.findUnique({ where: { id } });
  if (!existing) redirect(list);
  if (!canEditMeasure(actor, existing.userId)) redirect("/forbidden");
  await prisma.measure.delete({ where: { id } });
  await writeAudit(actor.id, "measure.delete", "Measure", id, `Removed ${existing.mm} mm.`);
  await enqueueWoundCompare(actor.id, { woundId: existing.woundId });
  await processDueJobs();
  refresh();
  redirect(`${list}?saved=1`);
}
