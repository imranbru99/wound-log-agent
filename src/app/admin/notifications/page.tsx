import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { deleteNotification } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All notices" };

export default async function AdminNotificationsPage() {
  await requirePermission("notifications.read");
  const rows = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true, email: true } } },
    take: 100,
  });
  return (
    <>
      <PageIntro kicker="Notices" title="Clinic sentences sent inside the app." lede="These rows are created when WOUND_COMPARE marks a length longer than the previous entry." />
      {rows.map((row) => (
        <article key={row.id} className="card" style={{ marginBottom: "0.7rem" }}>
          <p className="kicker">{formatWhen(row.createdAt)} · {row.user.name} · {row.read ? "read" : "unread"}</p>
          <h2>{row.title}</h2>
          <p>{row.body}</p>
          <form action={deleteNotification}>
            <input type="hidden" name="id" value={row.id} />
            <button className="btn btn-ghost" type="submit">Remove</button>
          </form>
        </article>
      ))}
      {rows.length === 0 ? <p>No notices yet.</p> : null}
    </>
  );
}
