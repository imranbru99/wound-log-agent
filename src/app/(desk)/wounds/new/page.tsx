import { PageIntro } from "@/components/bits";
import { WoundForm } from "@/components/forms";
import { activePeople, canWriteAllWounds, canWriteWounds } from "@/lib/access";
import { redirect } from "next/navigation";
import { requireUser } from "@/server/session";

export const metadata = { title: "Add a wound" };

export default async function NewWoundPage() {
  const user = await requireUser();
  if (!canWriteWounds(user)) redirect("/forbidden");
  const owners = canWriteAllWounds(user) ? await activePeople() : [];
  return (
    <>
      <PageIntro kicker="Wounds" title="Open a notebook." lede="Name it, pick a site word, and set the day you started logging. Add millimeters after the notebook exists." />
      <WoundForm owners={owners} canAssign={canWriteAllWounds(user)} />
    </>
  );
}
