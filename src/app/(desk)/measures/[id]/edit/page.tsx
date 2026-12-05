import { notFound, redirect } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { MeasureForm } from "@/components/forms";
import { canEditMeasure, canViewMeasure, woundWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Edit length" };

export default async function EditMeasurePage({ params }: Props) {
  const user = await requireUser();
  const { id } = await params;
  const measure = await prisma.measure.findUnique({ where: { id } });
  if (!measure || !canViewMeasure(user, measure.userId)) notFound();
  if (!canEditMeasure(user, measure.userId)) redirect("/forbidden");
  const wounds = await prisma.wound.findMany({
    where: woundWhere(user),
    include: { user: { select: { name: true } } },
    orderBy: { label: "asc" },
  });
  return (
    <>
      <PageIntro kicker="Lengths" title={`Edit ${measure.mm} mm`} lede="Saving runs WOUND_COMPARE for this notebook when a due job can start." />
      <MeasureForm
        measure={measure}
        wounds={wounds.map((wound) => ({ id: wound.id, label: wound.label, userName: wound.user.name }))}
      />
    </>
  );
}
