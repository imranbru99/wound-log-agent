import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { woundWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { SITES, siteLabel } from "@/lib/sites";
import { requireUser } from "@/server/session";

export const metadata = { title: "Sites" };

export default async function SitesPage() {
  const user = await requireUser();
  const wounds = await prisma.wound.findMany({ where: woundWhere(user), select: { id: true, site: true, label: true } });
  return (
    <>
      <PageIntro kicker="Sites" title="Notebooks grouped by site word." lede="These words only say where you are logging. They are not care instructions." />
      <div className="grid-3">
        {SITES.map((site) => {
          const rows = wounds.filter((wound) => wound.site === site.key);
          return (
            <article key={site.key} className="card">
              <h2>{site.label}</h2>
              <p>{rows.length} notebook{rows.length === 1 ? "" : "s"}</p>
              <ul>
                {rows.map((row) => (
                  <li key={row.id}>
                    <Link href={`/wounds/${row.id}`}>{row.label}</Link>
                  </li>
                ))}
              </ul>
              {rows.length === 0 ? <p className="muted">Nothing logged under {siteLabel(site.key).toLowerCase()}.</p> : null}
            </article>
          );
        })}
      </div>
    </>
  );
}
