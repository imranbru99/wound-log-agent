import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { markAllNotifications, markNotification } from "@/server/account-actions";
import { dismissOwnNotice } from "@/server/admin-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function NotificationsPage() {
  const user = await requireUser();
  const rows = await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageIntro kicker="Notices" title="When a length grew." lede="A notice repeats the clinic sentence after WOUND_COMPARE marks a length longer than the previous entry." />
      {rows.some((row) => !row.read) ? (
        <form action={markAllNotifications}>
          <button className="btn btn-ghost" type="submit">
            Mark all read
          </button>
        </form>
      ) : null}
      {rows.length === 0 ? <p>No notices yet.</p> : null}
      <div className="sample-stack">
        {rows.map((row) => (
          <article key={row.id} className="card">
            <p className="kicker">{formatWhen(row.createdAt)} {row.read ? "· read" : "· unread"}</p>
            <h2>{row.title}</h2>
            <p>{row.body}</p>
            <form action={row.read ? dismissOwnNotice : markNotification}>
              <input type="hidden" name="id" value={row.id} />
              <button className="btn btn-ghost" type="submit">
                {row.read ? "Dismiss" : "Mark read"}
              </button>
            </form>
          </article>
        ))}
      </div>
    </>
  );
}
