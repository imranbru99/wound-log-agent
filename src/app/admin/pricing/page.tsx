import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { deletePlan, savePlan } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Plans" };

export default async function PricingAdminPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const rows = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageIntro kicker="Plans" title="Public prices." lede="One feature per line. Keep them about the notebook." />
      <Flash saved={query.saved} error={query.error} />
      {rows.map((row) => (
        <form key={row.id} action={savePlan} className="fields card" style={{ marginBottom: "1rem" }}>
          <input type="hidden" name="id" value={row.id} />
          <label>Name<input name="name" defaultValue={row.name} required /></label>
          <label>Price<input name="price" defaultValue={row.price} required /></label>
          <label>Period<input name="period" defaultValue={row.period} /></label>
          <label>Description<textarea name="description" defaultValue={row.description} /></label>
          <label>Features<textarea name="features" defaultValue={row.features} /></label>
          <label>Sort<input name="sortOrder" type="number" defaultValue={row.sortOrder} /></label>
          <label className="check"><input type="checkbox" name="highlighted" defaultChecked={row.highlighted} /> Highlight</label>
          <button className="btn" type="submit">Save plan</button>
        </form>
      ))}
      {rows.map((row) => (
        <form key={`del-${row.id}`} action={deletePlan}>
          <input type="hidden" name="id" value={row.id} />
          <button className="btn btn-ghost" type="submit">Remove {row.name}</button>
        </form>
      ))}
      <h2>New plan</h2>
      <form action={savePlan} className="fields">
        <label>Name<input name="name" required /></label>
        <label>Price<input name="price" required /></label>
        <label>Period<input name="period" defaultValue="per month" /></label>
        <label>Description<textarea name="description" /></label>
        <label>Features<textarea name="features" placeholder="One feature per line" /></label>
        <label>Sort<input name="sortOrder" type="number" defaultValue={rows.length + 1} /></label>
        <label className="check"><input type="checkbox" name="highlighted" /> Highlight</label>
        <button className="btn" type="submit">Add plan</button>
      </form>
    </>
  );
}
