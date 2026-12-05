import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { siteLabel, statusLabel } from "@/lib/sites";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Office wounds" };

export default async function AdminWoundsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const query = await searchParams;
  await requireDesk();
  const rows = await prisma.wound.findMany({
    include: { user: { select: { name: true } }, _count: { select: { measures: true } } },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <>
      <PageIntro kicker="Office" title="Every wound notebook." lede="Staff can edit notebooks. They still cannot delete accounts or change roles." />
      <Flash saved={query.saved} />
      <p>
        <Link className="btn" href="/admin/wounds/new">Add a notebook</Link>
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
                <td><Link href={`/admin/wounds/${row.id}`}>{row.label}</Link></td>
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
    </>
  );
}
