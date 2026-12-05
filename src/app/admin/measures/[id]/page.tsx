import Link from "next/link";
import { notFound } from "next/navigation";
import { ClinicCall, Flash, MarkPill, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { deleteMeasure } from "@/server/measure-actions";
import { requireDesk } from "@/server/session";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const measure = await prisma.measure.findUnique({ where: { id } });
  return { title: measure ? `${measure.mm} mm` : "Length" };
}

export default async function AdminMeasurePage({ params, searchParams }: Props) {
  await requireDesk();
  const { id } = await params;
  const query = await searchParams;
  const measure = await prisma.measure.findUnique({ where: { id }, include: { wound: true, user: true } });
  if (!measure) notFound();
  const previous = await prisma.measure.findFirst({
    where: {
      woundId: measure.woundId,
      id: { not: measure.id },
      OR: [
        { recordedOn: { lt: measure.recordedOn } },
        { recordedOn: measure.recordedOn, createdAt: { lt: measure.createdAt } },
      ],
    },
    orderBy: [{ recordedOn: "desc" }, { createdAt: "desc" }],
  });
  const newer = await prisma.measure.count({
    where: {
      woundId: measure.woundId,
      id: { not: measure.id },
      OR: [
        { recordedOn: { gt: measure.recordedOn } },
        { recordedOn: measure.recordedOn, createdAt: { gt: measure.createdAt } },
      ],
    },
  });
  return (
    <>
      <PageIntro kicker={measure.wound.label} title={`${measure.mm} mm`} lede={`${formatWhen(measure.recordedOn)} · ${measure.user.name}`} />
      <Flash saved={query.saved} error={query.error} />
      <p>Stored mark: <MarkPill mark={measure.compareResult} /></p>
      {newer === 0 ? <ClinicCall latestMm={measure.mm} previousMm={previous?.mm} /> : <p className="muted">A newer length is on this notebook.</p>}
      <p>{measure.note || "No note."}</p>
      <p>Photo filename: {measure.photoFilename || "none"}</p>
      <p><Link className="btn" href={`/admin/measures/${measure.id}/edit`}>Edit length</Link></p>
      <form action={deleteMeasure}>
        <input type="hidden" name="id" value={measure.id} />
        <input type="hidden" name="office" value="1" />
        <label className="check"><input type="checkbox" name="confirm" /> Remove this length</label>
        <button className="btn btn-ghost" type="submit">Remove length</button>
      </form>
    </>
  );
}
