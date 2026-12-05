import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "People" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("users.read");
  const query = await searchParams;
  const rows = await prisma.user.findMany({ include: { role: true }, orderBy: { name: "asc" } });
  return (
    <>
      <PageIntro kicker="People" title="Accounts on this install." lede="Staff can update contact details. Deleting an account and editing roles stay with an admin." />
      <Flash saved={query.saved} />
      <p><Link className="btn" href="/admin/users/new">Add a person</Link></p>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th><th>Active</th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td><Link href={`/admin/users/${row.id}`}>{row.name}</Link></td>
                <td>{row.email}</td>
                <td>{row.role.name}</td>
                <td>{row.active ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
