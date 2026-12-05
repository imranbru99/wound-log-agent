import { Flash, PageIntro } from "@/components/bits";
import { compareEnabled, publicBrand } from "@/lib/settings";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Settings" };

export default async function AdminSettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const [brand, enabled] = await Promise.all([publicBrand(), compareEnabled()]);
  return (
    <>
      <PageIntro kicker="Settings" title="Notebook name and the compare flag." lede="compareEnabled controls WOUND_COMPARE. The length page still compares the two millimeters when the flag is off." />
      <Flash saved={query.saved} error={query.error} />
      <form action={saveSettings} className="fields">
        <label>
          Company name
          <input name="companyName" defaultValue={brand.companyName} required />
        </label>
        <label>
          Support email
          <input name="supportEmail" type="email" defaultValue={brand.supportEmail} required />
        </label>
        <label>
          Notebook name
          <input name="notebookName" defaultValue={brand.notebookName} required />
        </label>
        <label className="check">
          <input type="checkbox" name="compareEnabled" defaultChecked={enabled} />
          compareEnabled — WOUND_COMPARE writes stored marks
        </label>
        <button className="btn" type="submit">Save settings</button>
      </form>
    </>
  );
}
