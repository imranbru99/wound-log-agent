import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { WoundForm } from "@/components/forms";
import { activePeople } from "@/lib/access";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Edit office wound" };

export default async function AdminEditWoundPage({ params }: Props) {
  await requirePermission("wounds.write.all");
  const { id } = await params;
  const wound = await prisma.wound.findUnique({ where: { id } });
  if (!wound) notFound();
  const owners = await activePeople();
  return (
    <>
      <PageIntro kicker="Office" title={`Edit ${wound.label}`} />
      <WoundForm wound={wound} owners={owners} canAssign office />
    </>
  );
}
