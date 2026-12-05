import Link from "next/link";
import { ClinicCall, PageIntro } from "@/components/bits";
import { MeasureTable } from "@/components/tables";
import { prisma } from "@/lib/db";
import { dayWindow } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Today" };

export default async function TodayPage() {
  const user = await requireUser();
  const { from, to } = dayWindow();
  const rows = await prisma.measure.findMany({
    where: { userId: user.id, recordedOn: { gte: from, lt: to } },
    include: { wound: true },
    orderBy: { recordedOn: "desc" },
  });
  const wounds = await prisma.wound.findMany({
    where: { userId: user.id },
    include: { measures: { orderBy: [{ recordedOn: "desc" }, { createdAt: "desc" }], take: 2 } },
  });
  const longerToday = wounds.filter((wound) => {
    const latest = wound.measures[0];
    const previous = wound.measures[1];
    if (!latest || !previous) return false;
    return latest.recordedOn >= from && latest.recordedOn < to && latest.mm > previous.mm;
  });

  return (
    <>
      <PageIntro kicker="Today" title="Lengths recorded today." lede="If today’s latest length is greater than the entry before it, the clinic sentence is on this page." />
      {longerToday.map((wound) => (
        <ClinicCall key={wound.id} latestMm={wound.measures[0]?.mm} previousMm={wound.measures[1]?.mm} />
      ))}
      <MeasureTable rows={rows} base="/measures" />
      <p>
        <Link href="/measures/new">Add a length</Link>
      </p>
    </>
  );
}
