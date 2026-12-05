import { PageIntro } from "@/components/bits";
import { WoundForm } from "@/components/forms";
import { activePeople } from "@/lib/access";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New office wound" };

export default async function AdminNewWoundPage() {
  await requirePermission("wounds.write.all");
  const owners = await activePeople();
  return (
    <>
      <PageIntro kicker="Office" title="Add a wound notebook." lede="Choose the person, the label, and the site word. Lengths come next." />
      <WoundForm owners={owners} canAssign office />
    </>
  );
}
