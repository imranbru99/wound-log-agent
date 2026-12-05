import { writeAudit } from "@/lib/audit";
import { markAgainst } from "@/lib/compare";
import { prisma } from "@/lib/db";
import { compareEnabled } from "@/lib/settings";

export const WOUND_COMPARE = "WOUND_COMPARE";

type ComparePayload = { measureId?: string; woundId?: string };

function parsePayload(payload: string): ComparePayload {
  try {
    const parsed = JSON.parse(payload) as ComparePayload;
    return {
      measureId: typeof parsed.measureId === "string" ? parsed.measureId : undefined,
      woundId: typeof parsed.woundId === "string" ? parsed.woundId : undefined,
    };
  } catch {
    return {};
  }
}

async function rewriteWound(woundId: string, actorId: string | null) {
  const wound = await prisma.wound.findUnique({ where: { id: woundId } });
  if (!wound) throw new Error("That wound notebook is no longer here.");
  const enabled = await compareEnabled();
  const measures = await prisma.measure.findMany({
    where: { woundId },
    orderBy: [{ recordedOn: "asc" }, { createdAt: "asc" }],
    include: { user: { select: { notifyOnLarger: true } } },
  });

  if (!enabled) {
    await writeAudit(
      actorId,
      "measure.compare.skip",
      "Wound",
      wound.id,
      `compareEnabled is off. Left ${measures.length} marks unchanged on ${wound.label}.`,
    );
    return `Skipped ${measures.length} lengths on ${wound.label} because compareEnabled is off. Stored marks were left unchanged.`;
  }

  let previous: number | null = null;
  let larger = 0;
  for (const measure of measures) {
    const next = markAgainst(measure.mm, previous);
    if (next !== measure.compareResult) {
      await prisma.measure.update({ where: { id: measure.id }, data: { compareResult: next } });
      if (next === "larger" && measure.user.notifyOnLarger) {
        await prisma.notification.create({
          data: {
            userId: measure.userId,
            title: "Length is longer than the previous entry",
            body: `Contact your clinic. ${wound.label} is ${measure.mm} mm, greater than the previous entry of ${previous} mm. Measure Note does not list treatment steps.`,
          },
        });
      }
    }
    if (next === "larger") larger += 1;
    previous = measure.mm;
  }

  await writeAudit(
    actorId,
    "measure.compare",
    "Wound",
    wound.id,
    `WOUND_COMPARE on ${wound.label}: ${measures.length} lengths, ${larger} longer than the previous entry.`,
  );
  return `Compared ${measures.length} lengths on ${wound.label}. ${larger} longer than the previous entry.`;
}

export async function applyWoundCompare(payload: string, actorId: string | null) {
  const parsed = parsePayload(payload);
  if (parsed.measureId) {
    const measure = await prisma.measure.findUnique({ where: { id: parsed.measureId } });
    if (!measure) throw new Error("That length is no longer in the notebook.");
    return rewriteWound(measure.woundId, actorId);
  }
  if (parsed.woundId) return rewriteWound(parsed.woundId, actorId);
  throw new Error("WOUND_COMPARE needs a measureId or a woundId.");
}

async function samePending(payload: ComparePayload) {
  const pending = await prisma.job.findMany({
    where: { type: WOUND_COMPARE, status: "pending", runAt: { lte: new Date() } },
    select: { payload: true },
  });
  return pending.some((job) => {
    const parsed = parsePayload(job.payload);
    if (payload.measureId && !payload.woundId) return parsed.measureId === payload.measureId && !parsed.woundId;
    if (payload.woundId && !payload.measureId) return parsed.woundId === payload.woundId && !parsed.measureId;
    return parsed.measureId === payload.measureId && parsed.woundId === payload.woundId;
  });
}

export async function enqueueWoundCompare(createdById: string, payload: ComparePayload, runAt = new Date()) {
  if (!payload.measureId && !payload.woundId) return null;
  if (await samePending(payload)) return null;
  const body: ComparePayload = {};
  if (payload.measureId) body.measureId = payload.measureId;
  if (payload.woundId) body.woundId = payload.woundId;
  return prisma.job.create({
    data: {
      type: WOUND_COMPARE,
      payload: JSON.stringify(body),
      status: "pending",
      runAt,
      createdById,
    },
  });
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      if (job.type !== WOUND_COMPARE) {
        throw new Error(`No handler is registered for job type ${job.type}.`);
      }
      const result = await applyWoundCompare(job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
