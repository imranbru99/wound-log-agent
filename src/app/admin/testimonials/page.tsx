import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { deleteTestimonial, saveTestimonial } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Quotes" };

export default async function TestimonialsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const rows = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageIntro kicker="Quotes" title="Lines from notebook keepers." lede="Quotes should talk about logging lengths, not about care results." />
      <Flash saved={query.saved} error={query.error} />
      {rows.map((row) => (
        <form key={row.id} action={saveTestimonial} className="fields card" style={{ marginBottom: "1rem" }}>
          <input type="hidden" name="id" value={row.id} />
          <label>Name<input name="name" defaultValue={row.name} required /></label>
          <label>Role<input name="role" defaultValue={row.role} /></label>
          <label>Quote<textarea name="quote" defaultValue={row.quote} required /></label>
          <label>Sort<input name="sortOrder" type="number" defaultValue={row.sortOrder} /></label>
          <label className="check"><input type="checkbox" name="published" defaultChecked={row.published} /> Published</label>
          <button className="btn" type="submit">Save quote</button>
        </form>
      ))}
      {rows.map((row) => (
        <form key={`del-${row.id}`} action={deleteTestimonial}>
          <input type="hidden" name="id" value={row.id} />
          <button className="btn btn-ghost" type="submit">Remove {row.name}</button>
        </form>
      ))}
      <h2>New quote</h2>
      <form action={saveTestimonial} className="fields">
        <label>Name<input name="name" required /></label>
        <label>Role<input name="role" /></label>
        <label>Quote<textarea name="quote" required /></label>
        <label>Sort<input name="sortOrder" type="number" defaultValue={rows.length + 1} /></label>
        <label className="check"><input type="checkbox" name="published" defaultChecked /> Published</label>
        <button className="btn" type="submit">Add quote</button>
      </form>
    </>
  );
}
