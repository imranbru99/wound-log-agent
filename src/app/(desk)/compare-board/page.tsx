import Link from "next/link";
import { ClinicCall, PageIntro } from "@/components/bits";
import { woundWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { compareEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Compare" };

export default async function CompareBoardPage() {
  const user = await requireUser();
  const [wounds, enabled] = await Promise.all([
    prisma.wound.findMany({
      where: woundWhere(user),
      include: {
        user: { select: { name: true } },
        measures: { orderBy: [{ recordedOn: "desc" }, { createdAt: "desc" }], take: 2 },
      },
      orderBy: { label: "asc" },
    }),
    compareEnabled(),
  ]);
  const longer = wounds.filter((wound) => {
    const latest = wound.measures[0];
    const previous = wound.measures[1];
    return latest && previous && latest.mm > previous.mm;
  });

  return (
    <>
      <PageIntro
        kicker="Compare"
        title="Where the latest length grew."
        lede="This board reads the two newest millimeters on each notebook. It does not wait for the job, and it does not list treatment steps."
      />
      <p className="muted">
        {enabled
          ? "compareEnabled is on. WOUND_COMPARE will store the longer mark and can leave a notice."
          : "compareEnabled is off. WOUND_COMPARE will leave stored marks unchanged. This page still compares the numbers."}
      </p>
      {longer.length === 0 ? <p>No notebook has a latest length greater than the previous entry.</p> : null}
      <div className="sample-stack">
        {longer.map((wound) => (
          <article key={wound.id} className="slip">
            <p className="kicker">
              {wound.label} · {wound.user.name}
            </p>
            <ClinicCall latestMm={wound.measures[0]?.mm} previousMm={wound.measures[1]?.mm} />
            <Link href={`/wounds/${wound.id}`}>Open notebook</Link>
          </article>
        ))}
      </div>
    </>
  );
}
