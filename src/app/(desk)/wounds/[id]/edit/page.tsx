import { notFound, redirect } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { WoundForm } from "@/components/forms";
import { activePeople, canEditWound, canViewWound, canWriteAllWounds } from "@/lib/access";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Edit wound" };

export default async function EditWoundPage({ params }: Props) {
  const user = await requireUser();
  const { id } = await params;
  const wound = await prisma.wound.findUnique({ where: { id } });
  if (!wound || !canViewWound(user, wound.userId)) notFound();
  if (!canEditWound(user, wound.userId)) redirect("/forbidden");
  const owners = canWriteAllWounds(user) ? await activePeople() : [];
  return (
    <>
      <PageIntro kicker="Wounds" title={`Edit ${wound.label}`} lede="Change the label, site word, or filename note. Lengths stay on the length pages." />
      <WoundForm wound={wound} owners={owners} canAssign={canWriteAllWounds(user)} />
    </>
  );
}
