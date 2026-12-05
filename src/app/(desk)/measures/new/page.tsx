import { redirect } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { MeasureForm } from "@/components/forms";
import { canWriteMeasures, woundWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Add a length" };

export default async function NewMeasurePage() {
  const user = await requireUser();
  if (!canWriteMeasures(user)) redirect("/forbidden");
  const wounds = await prisma.wound.findMany({
    where: woundWhere(user),
    include: { user: { select: { name: true } } },
    orderBy: { label: "asc" },
  });
  return (
    <>
      <PageIntro
        kicker="Lengths"
        title="Type a length in millimeters."
        lede="Add the number, the time, a note, and a filename if you have one. If this becomes the latest length and it is greater than the previous entry, the page will say to contact your clinic."
      />
      {wounds.length === 0 ? (
        <p>Open a wound notebook before you add a length.</p>
      ) : (
        <MeasureForm wounds={wounds.map((wound) => ({ id: wound.id, label: wound.label, userName: wound.user.name }))} />
      )}
    </>
  );
}
