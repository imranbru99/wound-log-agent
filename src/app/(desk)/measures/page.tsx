import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { MeasureTable } from "@/components/tables";
import { measureWhere } from "@/lib/access";
import { COMPARE_MARKS, isCompareMark } from "@/lib/compare";
import { prisma } from "@/lib/db";
import { SITES, isSite } from "@/lib/sites";
import { requireUser } from "@/server/session";
import type { Prisma } from "@prisma/client";

export const metadata = { title: "Lengths" };

export default async function MeasuresPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; mark?: string; site?: string }>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const where: Prisma.MeasureWhereInput = measureWhere(user);
  if (query.mark && isCompareMark(query.mark)) where.compareResult = query.mark;
  if (query.site && isSite(query.site)) where.wound = { site: query.site };
  const rows = await prisma.measure.findMany({
    where,
    include: { wound: true, user: { select: { name: true } } },
    orderBy: [{ recordedOn: "desc" }, { createdAt: "desc" }],
  });

  return (
    <>
      <PageIntro kicker="Lengths" title="Every millimeter you can see." lede="Filter by compare mark or site word. Open a row for the note and the clinic sentence when this length is the latest and it grew." />
      <Flash saved={query.saved} />
      <form className="filters" method="get">
        <label>
          Mark
          <select name="mark" defaultValue={query.mark || ""}>
            <option value="">Any mark</option>
            {COMPARE_MARKS.map((mark) => (
              <option key={mark} value={mark}>
                {mark}
              </option>
            ))}
          </select>
        </label>
        <label>
          Site
          <select name="site" defaultValue={query.site || ""}>
            <option value="">Any site</option>
            {SITES.map((site) => (
              <option key={site.key} value={site.key}>
                {site.label}
              </option>
            ))}
          </select>
        </label>
        <button className="btn" type="submit">
          Filter
        </button>
      </form>
      <MeasureTable rows={rows} base="/measures" showPerson />
      <p>
        <Link href="/measures/new">Add a length</Link>
      </p>
    </>
  );
}
