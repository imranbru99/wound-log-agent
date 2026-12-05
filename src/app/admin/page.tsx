import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { compareEnabled } from "@/lib/settings";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Office" };

export default async function AdminHomePage() {
  const user = await requireDesk();
  const [people, wounds, measures, jobs, unread, enabled] = await Promise.all([
    prisma.user.count(),
    prisma.wound.count(),
    prisma.measure.count(),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.notification.count({ where: { read: false } }),
    compareEnabled(),
  ]);
  const longer = await prisma.measure.count({ where: { compareResult: "larger" } });
  return (
    <>
      <PageIntro
        kicker="Office"
        title={`Desk for ${user.name.split(" ")[0]}.`}
        lede="WOUND_COMPARE, accounts, and the journal live here. Staff cannot edit roles or delete users."
      />
      <div className="stats">
        <article className="stat"><span className="muted">People</span><b>{people}</b></article>
        <article className="stat"><span className="muted">Notebooks</span><b>{wounds}</b></article>
        <article className="stat"><span className="muted">Lengths</span><b>{measures}</b></article>
        <article className="stat"><span className="muted">Longer marks</span><b>{longer}</b></article>
      </div>
      <p>
        compareEnabled is {enabled ? "on" : "off"}. Pending jobs: {jobs}. Unread notices: {unread}.
      </p>
      <p>
        <Link href="/admin/jobs">Open the job queue</Link> · <Link href="/admin/measures">Review lengths</Link>
      </p>
    </>
  );
}
