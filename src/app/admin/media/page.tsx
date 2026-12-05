import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { deleteMedia, saveMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Filename register" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const rows = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageIntro
        kicker="Filenames"
        title="A register of filename notes."
        lede="Type a filename such as left-shin-02.jpg. There is no file picker, no upload, and no vision model."
      />
      <Flash saved={query.saved} error={query.error} />
      {rows.map((row) => (
        <form key={row.id} action={saveMedia} className="fields card" style={{ marginBottom: "1rem" }}>
          <input type="hidden" name="id" value={row.id} />
          <label>Label<input name="name" defaultValue={row.name} required /></label>
          <label>Filename<input name="path" defaultValue={row.path} required /></label>
          <p className="muted">Stored kind: {row.mime}</p>
          <label>Note<textarea name="note" defaultValue={row.note} /></label>
          <button className="btn" type="submit">Save filename</button>
        </form>
      ))}
      {rows.map((row) => (
        <form key={`del-${row.id}`} action={deleteMedia}>
          <input type="hidden" name="id" value={row.id} />
          <button className="btn btn-ghost" type="submit">Remove {row.path}</button>
        </form>
      ))}
      <h2>New filename note</h2>
      <form action={saveMedia} className="fields">
        <label>Label<input name="name" required /></label>
        <label>Filename<input name="path" placeholder="ruler-margin.svg" required /></label>
        <label>Note<textarea name="note" /></label>
        <button className="btn" type="submit">Add filename</button>
      </form>
    </>
  );
}
