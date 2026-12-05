import Link from "next/link";
import { ClinicCall, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { compareEnabled, publicBrand } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser();
  const [wounds, enabled, brand, unread, count] = await Promise.all([
    prisma.wound.findMany({
      where: { userId: user.id },
      include: { measures: { orderBy: [{ recordedOn: "desc" }, { createdAt: "desc" }], take: 2 } },
      orderBy: { updatedAt: "desc" },
    }),
    compareEnabled(),
    publicBrand(),
    prisma.notification.count({ where: { userId: user.id, read: false } }),
    prisma.measure.count({ where: { userId: user.id } }),
  ]);

  return (
    <>
      <PageIntro
        kicker={brand.notebookName}
        title={`Hello, ${user.name.split(" ")[0]}.`}
        lede="Your latest length sits next to the one before it. A longer latest length asks you to contact your clinic."
      />
      <p className="muted">
        {enabled
          ? "compareEnabled is on, so WOUND_COMPARE will write stored marks."
          : "compareEnabled is off, so WOUND_COMPARE will skip and leave stored marks unchanged."}{" "}
        Lengths on your notebooks: {count}. Unread notices: {unread}.
      </p>
      {wounds.length === 0 ? (
        <p>
          No wound notebook yet. <Link href="/wounds/new">Add the first one</Link>.
        </p>
      ) : (
        <div className="sample-stack">
          {wounds.map((wound) => {
            const latest = wound.measures[0];
            const previous = wound.measures[1];
            return (
              <article key={wound.id} className="slip">
                <p className="kicker">{wound.label}</p>
                {latest ? (
                  <>
                    <strong>{latest.mm} mm</strong>
                    <p>
                      {formatWhen(latest.recordedOn)}
                      {previous ? ` · previous ${previous.mm} mm` : " · first length"}
                    </p>
                    <ClinicCall latestMm={latest.mm} previousMm={previous?.mm} />
                    <Link href={`/wounds/${wound.id}`}>Open the notebook</Link>
                  </>
                ) : (
                  <p>
                    No length yet. <Link href="/measures/new">Add one</Link>.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
