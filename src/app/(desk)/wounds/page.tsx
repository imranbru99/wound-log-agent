import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { woundWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { siteLabel, statusLabel } from "@/lib/sites";
import { requireUser } from "@/server/session";

export const metadata = { title: "Wounds" };

export default async function WoundsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const rows = await prisma.wound.findMany({
    where: woundWhere(user),
    include: { user: { select: { name: true } }, _count: { select: { measures: true } } },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <>
      <PageIntro kicker="Wounds" title="Notebooks you can see." lede="A notebook is a label and a site word. Lengths are added on their own page." />
      <Flash saved={query.saved} />
      <p>
        <Link className="btn" href="/wounds/new">
          Add a wound
        </Link>
      </p>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Label</th>
              <th>Site</th>
              <th>Status</th>
              <th>Started</th>
              <th>Lengths</th>
              <th>Person</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <Link href={`/wounds/${row.id}`}>{row.label}</Link>
                </td>
                <td>{siteLabel(row.site)}</td>
                <td>{statusLabel(row.status)}</td>
                <td>{formatDay(row.openedOn)}</td>
                <td>{row._count.measures}</td>
                <td>{row.user.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 ? <p>No notebooks yet.</p> : null}
    </>
  );
}
