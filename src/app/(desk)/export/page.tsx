import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { COMPARE_MARKS } from "@/lib/compare";
import { can } from "@/lib/permissions";
import { SITES } from "@/lib/sites";
import { requireUser } from "@/server/session";

export const metadata = { title: "CSV" };

export default async function ExportPage({
  searchParams,
}: {
  searchParams: Promise<{ mark?: string; site?: string }>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const mark = query.mark || "";
  const site = query.site || "";
  const own = `/api/measures/export?scope=own${mark ? `&mark=${mark}` : ""}${site ? `&site=${site}` : ""}`;
  const all = `/api/measures/export?scope=all${mark ? `&mark=${mark}` : ""}${site ? `&site=${site}` : ""}`;
  const canAll = can(user, "export.measures") || can(user, "measures.read.all");

  return (
    <>
      <PageIntro
        kicker="CSV"
        title="Download lengths as a spreadsheet."
        lede="Columns are recordedOn, mm, note, photoFilename, compareResult, wound, site, person, and email. The filename column is text."
      />
      <form className="filters" method="get">
        <label>
          Mark
          <select name="mark" defaultValue={mark}>
            <option value="">Any mark</option>
            {COMPARE_MARKS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label>
          Site
          <select name="site" defaultValue={site}>
            <option value="">Any site</option>
            {SITES.map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <button className="btn" type="submit">
          Update links
        </button>
      </form>
      <p>
        <Link className="btn" href={own}>
          Download my lengths
        </Link>
      </p>
      {canAll ? (
        <p>
          <Link className="btn btn-ghost" href={all}>
            Download every length
          </Link>
        </p>
      ) : (
        <p className="muted">A full-install export needs the export permission. Your own lengths are always available.</p>
      )}
    </>
  );
}
