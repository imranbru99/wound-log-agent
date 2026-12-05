import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { deleteUser } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const person = await prisma.user.findUnique({ where: { id } });
  return { title: person?.name ?? "Person" };
}

export default async function UserDetailPage({ params, searchParams }: Props) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await searchParams;
  const person = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!person) notFound();
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const canWrite = can(actor, "users.write") && (actor.role === "ADMIN" || person.role.name !== "ADMIN");
  return (
    <>
      <PageIntro kicker={person.role.name} title={person.name} lede={person.email} />
      <Flash saved={query.saved} error={query.error} />
      {canWrite ? (
        <UserForm
          person={person}
          roles={roles}
          canEditRoles={can(actor, "roles.write")}
          lockedRoleId={person.roleId}
        />
      ) : (
        <p>This admin account can be edited by an admin only.</p>
      )}
      {can(actor, "users.delete") ? (
        <form action={deleteUser}>
          <input type="hidden" name="id" value={person.id} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            Delete this account and its notebooks
          </label>
          <button className="btn btn-ghost" type="submit">Delete account</button>
        </form>
      ) : (
        <p className="muted">Staff cannot delete users.</p>
      )}
    </>
  );
}
