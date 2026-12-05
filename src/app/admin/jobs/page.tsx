import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { enqueueCompare, processJobs } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Jobs" };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; processed?: string; completed?: string; failed?: string }>;
}) {
  await requirePermission("jobs.read");
  const query = await searchParams;
  const [jobs, wounds] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 50, include: { createdBy: { select: { name: true } } } }),
    prisma.wound.findMany({ orderBy: { label: "asc" }, select: { id: true, label: true } }),
  ]);
  const saved = query.processed ? `Processed ${query.processed}, completed ${query.completed}, failed ${query.failed}.` : query.saved;
  return (
    <>
      <PageIntro kicker="Jobs" title="WOUND_COMPARE queue." lede="The job compares each length with the one before it on the same notebook when compareEnabled is on." />
      <Flash saved={saved} error={query.error} />
      <form action={processJobs}>
        <button className="btn" type="submit">Run due jobs</button>
      </form>
      <form action={enqueueCompare} className="fields" style={{ marginTop: "1rem" }}>
        <label>
          Wound notebook
          <select name="woundId" defaultValue={wounds[0]?.id}>
            {wounds.map((wound) => (
              <option key={wound.id} value={wound.id}>{wound.label}</option>
            ))}
          </select>
        </label>
        <label>
          Or a single length id
          <input name="measureId" placeholder="Leave blank to compare the whole notebook" />
        </label>
        <button className="btn btn-ghost" type="submit">Enqueue WOUND_COMPARE</button>
      </form>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr><th>When</th><th>Type</th><th>Status</th><th>By</th></tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td><Link href={`/admin/jobs/${job.id}`}>{formatWhen(job.createdAt)}</Link></td>
                <td>{job.type}</td>
                <td>{job.status}</td>
                <td>{job.createdBy?.name || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
