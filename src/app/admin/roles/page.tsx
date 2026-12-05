import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Roles" };

export default async function RolesPage() {
  const actor = await requireDesk();
  const roles = await prisma.role.findMany({ include: { permissions: true, _count: { select: { users: true } } }, orderBy: { name: "asc" } });
  return (
    <>
      <PageIntro
        kicker="Roles"
        title="Admin, staff, and member."
        lede={can(actor, "roles.write") ? "Admins can change which permissions a role holds." : "You can read roles. Staff cannot edit them."}
      />
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr><th>Role</th><th>People</th><th>Permissions</th><th></th></tr>
          </thead>
          <tbody>
            {roles.map((role) => (
              <tr key={role.id}>
                <td>{role.name}</td>
                <td>{role._count.users}</td>
                <td>{role.permissions.length}</td>
                <td><Link href={`/admin/roles/${role.id}`}>Open</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
