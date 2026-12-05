import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { deleteMessage } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Message" };

export default async function ContactDetailPage({ params }: Props) {
  await requirePermission("messages.read");
  const { id } = await params;
  const row = await prisma.contactMessage.findUnique({ where: { id } });
  if (!row) notFound();
  return (
    <>
      <PageIntro kicker={formatWhen(row.createdAt)} title={row.subject} lede={`${row.name} · ${row.email}`} />
      <p>{row.message}</p>
      <form action={deleteMessage}>
        <input type="hidden" name="id" value={row.id} />
        <button className="btn btn-ghost" type="submit">Remove message</button>
      </form>
    </>
  );
}
