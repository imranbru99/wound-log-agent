import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> };

export const metadata = { title: "Job" };

export default async function JobDetailPage({ params, searchParams }: Props) {
  await requirePermission("jobs.read");
  const { id } = await params;
  const query = await searchParams;
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: true } });
  if (!job) notFound();
  return (
    <>
      <PageIntro kicker={job.status} title={job.type} lede={`Queued ${formatWhen(job.createdAt)} · run ${formatWhen(job.runAt)} · attempts ${job.attempts}`} />
      <Flash saved={query.saved} />
      <p>Created by {job.createdBy?.name || "unknown"}.</p>
      <h2>Payload</h2>
      <pre>{job.payload}</pre>
      <h2>Result</h2>
      <p>{job.result || "No result yet."}</p>
      {job.lastError ? <p className="note-bad">{job.lastError}</p> : null}
    </>
  );
}
