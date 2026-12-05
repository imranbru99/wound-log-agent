import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Messages" };

export default async function ContactsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("messages.read");
  const query = await searchParams;
  const rows = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageIntro kicker="Messages" title="Notes from the contact form." />
      <Flash saved={query.saved} />
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr><th>When</th><th>From</th><th>Subject</th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{formatWhen(row.createdAt)}</td>
                <td>{row.name}</td>
                <td><Link href={`/admin/contacts/${row.id}`}>{row.subject}</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
