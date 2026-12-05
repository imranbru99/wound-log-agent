import Link from "next/link";
import { notFound } from "next/navigation";
import { ClinicCall, Flash, MarkPill, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay, formatWhen } from "@/lib/format";
import { siteLabel, statusLabel } from "@/lib/sites";
import { deleteWound } from "@/server/wound-actions";
import { requireDesk } from "@/server/session";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const wound = await prisma.wound.findUnique({ where: { id } });
  return { title: wound?.label ?? "Wound" };
}

export default async function AdminWoundPage({ params, searchParams }: Props) {
  await requireDesk();
  const { id } = await params;
  const query = await searchParams;
  const wound = await prisma.wound.findUnique({
    where: { id },
    include: { user: true, measures: { orderBy: [{ recordedOn: "desc" }, { createdAt: "desc" }] } },
  });
  if (!wound) notFound();
  const latest = wound.measures[0];
  const previous = wound.measures[1];
  return (
    <>
      <PageIntro kicker={siteLabel(wound.site)} title={wound.label} lede={`${statusLabel(wound.status)} · since ${formatDay(wound.openedOn)} · ${wound.user.name}`} />
      <Flash saved={query.saved} error={query.error} />
      <ClinicCall latestMm={latest?.mm} previousMm={previous?.mm} />
      <p>{wound.note || "No notebook note."}</p>
      <p>Photo filename: {wound.photoFilename || "none"}</p>
      <p>
        <Link className="btn" href={`/admin/wounds/${wound.id}/edit`}>Edit notebook</Link>
      </p>
      <h2>Lengths</h2>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr><th>When</th><th>mm</th><th>Mark</th><th>Filename</th></tr>
          </thead>
          <tbody>
            {wound.measures.map((row) => (
              <tr key={row.id}>
                <td><Link href={`/admin/measures/${row.id}`}>{formatWhen(row.recordedOn)}</Link></td>
                <td>{row.mm}</td>
                <td><MarkPill mark={row.compareResult} /></td>
                <td>{row.photoFilename || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form action={deleteWound}>
        <input type="hidden" name="id" value={wound.id} />
        <input type="hidden" name="office" value="1" />
        <label className="check">
          <input type="checkbox" name="confirm" />
          Remove this notebook and its lengths
        </label>
        <button className="btn btn-ghost" type="submit">Remove notebook</button>
      </form>
    </>
  );
}
