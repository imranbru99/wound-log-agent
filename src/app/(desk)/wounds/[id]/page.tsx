import Link from "next/link";
import { notFound } from "next/navigation";
import { ClinicCall, Flash, MarkPill, PageIntro } from "@/components/bits";
import { canEditWound, canViewWound } from "@/lib/access";
import { prisma } from "@/lib/db";
import { formatDay, formatWhen } from "@/lib/format";
import { siteLabel, statusLabel } from "@/lib/sites";
import { deleteWound } from "@/server/wound-actions";
import { requireUser } from "@/server/session";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const wound = await prisma.wound.findUnique({ where: { id } });
  return { title: wound?.label ?? "Wound" };
}

export default async function WoundPage({ params, searchParams }: Props) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const wound = await prisma.wound.findUnique({
    where: { id },
    include: {
      user: true,
      measures: { orderBy: [{ recordedOn: "desc" }, { createdAt: "desc" }] },
    },
  });
  if (!wound || !canViewWound(user, wound.userId)) notFound();
  const latest = wound.measures[0];
  const previous = wound.measures[1];
  const editable = canEditWound(user, wound.userId);

  return (
    <>
      <PageIntro kicker={siteLabel(wound.site)} title={wound.label} lede={`${statusLabel(wound.status)} · logging since ${formatDay(wound.openedOn)} · ${wound.user.name}`} />
      <Flash saved={query.saved} error={query.error} />
      <ClinicCall latestMm={latest?.mm} previousMm={previous?.mm} />
      <p>{wound.note || "No notebook note yet."}</p>
      <p>Photo filename: {wound.photoFilename || "none"}</p>
      {editable ? (
        <p>
          <Link className="btn" href={`/wounds/${wound.id}/edit`}>
            Edit notebook
          </Link>{" "}
          <Link className="btn btn-ghost" href={`/measures/new`}>
            Add a length
          </Link>
        </p>
      ) : null}
      <h2>Lengths</h2>
      {wound.measures.length === 0 ? (
        <p>No lengths yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>When</th>
                <th>mm</th>
                <th>Mark</th>
                <th>Filename</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {wound.measures.map((row) => (
                <tr key={row.id}>
                  <td>
                    <Link href={`/measures/${row.id}`}>{formatWhen(row.recordedOn)}</Link>
                  </td>
                  <td>{row.mm}</td>
                  <td>
                    <MarkPill mark={row.compareResult} />
                  </td>
                  <td>{row.photoFilename || "—"}</td>
                  <td>{row.note || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editable ? (
        <form action={deleteWound} style={{ marginTop: "1.5rem" }}>
          <input type="hidden" name="id" value={wound.id} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            Remove this notebook and its lengths
          </label>
          <button className="btn btn-ghost" type="submit">
            Remove notebook
          </button>
        </form>
      ) : null}
    </>
  );
}
