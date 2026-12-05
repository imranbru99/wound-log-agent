import { Flash, PageIntro } from "@/components/bits";
import { PasswordForm } from "@/components/forms";

export const metadata = { title: "Preferences" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const query = await searchParams;
  return (
    <>
      <PageIntro
        kicker="Preferences"
        title="Change your password."
        lede="Install settings, including compareEnabled, live in the office. This page is only your sign-in."
      />
      <Flash saved={query.saved} />
      <PasswordForm />
    </>
  );
}
