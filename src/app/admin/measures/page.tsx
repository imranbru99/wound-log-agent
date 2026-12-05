import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { MeasureTable } from "@/components/tables";
import { COMPARE_MARKS, isCompareMark } from "@/lib/compare";
import { prisma } from "@/lib/db";
import { SITES, isSite } from "@/lib/sites";
import { requireDesk } from "@/server/session";
import type { Prisma } from "@prisma/client";

export const metadata = { title: "Office lengths" };

export default async function AdminMeasuresPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; mark?: string; site?: string }>;
}) {
  await requireDesk();
  const query = await searchParams;
  const where: Prisma.MeasureWhereInput = {};
  if (query.mark && isCompareMark(query.mark)) where.compareResult = query.mark;
  if (query.site && isSite(query.site)) where.wound = { site: query.site };
  const rows = await prisma.measure.findMany({
    where,
    include: { wound: true, user: { select: { name: true } } },
    orderBy: [{ recordedOn: "desc" }, { createdAt: "desc" }],
  });
  return (
    <>
      <PageIntro kicker="Office" title="Every length on this install." lede="A longer latest length still says to contact your clinic on the length page." />
      <Flash saved={query.saved} />
      <form className="filters" method="get">
        <label>
          Mark
          <select name="mark" defaultValue={query.mark || ""}>
            <option value="">Any mark</option>
            {COMPARE_MARKS.map((mark) => (
              <option key={mark} value={mark}>{mark}</option>
            ))}
          </select>
        </label>
        <label>
          Site
          <select name="site" defaultValue={query.site || ""}>
            <option value="">Any site</option>
            {SITES.map((site) => (
              <option key={site.key} value={site.key}>{site.label}</option>
            ))}
          </select>
        </label>
        <button className="btn" type="submit">Filter</button>
      </form>
      <p><Link className="btn" href="/admin/measures/new">Add a length</Link></p>
      <MeasureTable rows={rows} base="/admin/measures" showPerson />
    </>
  );
}
