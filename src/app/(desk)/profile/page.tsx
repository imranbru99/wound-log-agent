import { Flash, PageIntro } from "@/components/bits";
import { ProfileForm } from "@/components/forms";
import { requireUser } from "@/server/session";

export const metadata = { title: "Profile" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <>
      <PageIntro kicker="Profile" title={user.name} lede={`${user.email} · ${user.role}. Role changes are not on this page.`} />
      <Flash saved={query.saved} />
      <ProfileForm name={user.name} phone={user.phone} address={user.address} notifyOnLarger={user.notifyOnLarger} />
    </>
  );
}
