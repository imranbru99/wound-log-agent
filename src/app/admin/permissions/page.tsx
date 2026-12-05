import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Permissions" };

export default async function PermissionsPage() {
  await requireDesk();
  const rows = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  return (
    <>
      <PageIntro kicker="Permissions" title="What each key allows." lede="users.delete and roles.write are admin-only. Staff are seeded without them." />
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr><th>Key</th><th>Name</th><th>Description</th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.key}</td>
                <td>{row.name}</td>
                <td>{row.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
