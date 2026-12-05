import { PageIntro, Flash } from "@/components/bits";
import { ContactForm } from "@/components/forms";
import { publicBrand } from "@/lib/settings";
import { getSessionUser } from "@/server/session";

export const metadata = { title: "Contact" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const [query, user, brand] = await Promise.all([searchParams, getSessionUser(), publicBrand()]);
  return (
    <article className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Contact"
        title="Write to the notebook desk."
        lede={`Product mail is ${brand.supportEmail}. Software contact is Imran Ahmed at me@imrandev.bd.`}
      />
      <Flash saved={query.saved} />
      {query.saved ? <p>Your message is in the office queue.</p> : <ContactForm name={user?.name ?? ""} email={user?.email ?? ""} />}
    </article>
  );
}
