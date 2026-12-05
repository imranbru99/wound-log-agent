import Link from "next/link";
import { notFound } from "next/navigation";
import { ClinicCall, Flash, MarkPill, PageIntro } from "@/components/bits";
import { canEditMeasure, canViewMeasure } from "@/lib/access";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { siteLabel } from "@/lib/sites";
import { deleteMeasure } from "@/server/measure-actions";
import { requireUser } from "@/server/session";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const measure = await prisma.measure.findUnique({ where: { id } });
  return { title: measure ? `${measure.mm} mm` : "Length" };
}

export default async function MeasurePage({ params, searchParams }: Props) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const measure = await prisma.measure.findUnique({ where: { id }, include: { wound: true, user: true } });
  if (!measure || !canViewMeasure(user, measure.userId)) notFound();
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
  const isLatest = newer === 0;
  const editable = canEditMeasure(user, measure.userId);

  return (
    <>
      <PageIntro
        kicker={measure.wound.label}
        title={`${measure.mm} mm`}
        lede={`${formatWhen(measure.recordedOn)} · ${siteLabel(measure.wound.site)} · ${measure.user.name}`}
      />
      <Flash saved={query.saved} error={query.error} />
      <p>
        Stored mark: <MarkPill mark={measure.compareResult} />
      </p>
      {isLatest ? (
        <ClinicCall latestMm={measure.mm} previousMm={previous?.mm} />
      ) : (
        <p className="muted">A newer length is on this notebook. The clinic sentence follows the latest length.</p>
      )}
      <p>{measure.note || "No note on this length."}</p>
      <p>Photo filename: {measure.photoFilename || "none"}. The file is not stored here.</p>
      {previous ? <p>Previous entry: {previous.mm} mm on {formatWhen(previous.recordedOn)}.</p> : <p>This is the first length on the notebook.</p>}
      <p>
        <Link href={`/wounds/${measure.woundId}`}>Back to the notebook</Link>
      </p>
      {editable ? (
        <>
          <p>
            <Link className="btn" href={`/measures/${measure.id}/edit`}>
              Edit length
            </Link>
          </p>
          <form action={deleteMeasure}>
            <input type="hidden" name="id" value={measure.id} />
            <label className="check">
              <input type="checkbox" name="confirm" />
              Remove this length
            </label>
            <button className="btn btn-ghost" type="submit">
              Remove length
            </button>
          </form>
        </>
      ) : null}
    </>
  );
}
