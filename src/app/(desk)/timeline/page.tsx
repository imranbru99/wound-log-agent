import { PageIntro } from "@/components/bits";
import { MeasureTable } from "@/components/tables";
import { measureWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Timeline" };

export default async function TimelinePage() {
  const user = await requireUser();
  const rows = await prisma.measure.findMany({
    where: measureWhere(user),
    include: { wound: true, user: { select: { name: true } } },
    orderBy: [{ recordedOn: "asc" }, { createdAt: "asc" }],
  });
  return (
    <>
      <PageIntro kicker="Timeline" title="Lengths from the first day forward." lede="Oldest first, so you can see when a number grew past the one before it." />
      <MeasureTable rows={rows} base="/measures" showPerson />
    </>
  );
}
