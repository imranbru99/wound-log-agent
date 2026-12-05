import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { MeasureForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Edit office length" };

export default async function AdminEditMeasurePage({ params }: Props) {
  await requirePermission("measures.write.all");
  const { id } = await params;
  const measure = await prisma.measure.findUnique({ where: { id } });
  if (!measure) notFound();
  const wounds = await prisma.wound.findMany({ include: { user: { select: { name: true } } }, orderBy: { label: "asc" } });
  return (
    <>
      <PageIntro kicker="Office" title={`Edit ${measure.mm} mm`} />
      <MeasureForm office measure={measure} wounds={wounds.map((wound) => ({ id: wound.id, label: wound.label, userName: wound.user.name }))} />
    </>
  );
}
