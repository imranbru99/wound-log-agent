import { PageIntro } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New person" };

export default async function NewUserPage() {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const member = roles.find((role) => role.name === "USER");
  return (
    <>
      <PageIntro kicker="People" title="Create an account." lede="Staff can create a member account. They cannot assign another role." />
      <UserForm roles={roles} canEditRoles={can(actor, "roles.write")} lockedRoleId={member?.id} />
    </>
  );
}
