import { PageIntro } from "@/components/bits";
import { MeasureForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New office length" };

export default async function AdminNewMeasurePage() {
  await requirePermission("measures.write.all");
  const wounds = await prisma.wound.findMany({ include: { user: { select: { name: true } } }, orderBy: { label: "asc" } });
  return (
    <>
      <PageIntro kicker="Office" title="Add a length for any notebook." lede="Millimeters, a time, a note, and an optional filename. No picture is uploaded." />
      <MeasureForm office wounds={wounds.map((wound) => ({ id: wound.id, label: wound.label, userName: wound.user.name }))} />
    </>
  );
}
