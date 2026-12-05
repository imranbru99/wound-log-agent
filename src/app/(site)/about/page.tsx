import { PageIntro } from "@/components/bits";
import { publicBrand } from "@/lib/settings";

export const metadata = { title: "About" };

export default async function AboutPage() {
  const brand = await publicBrand();
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="About"
        title={`${brand.companyName} keeps a clay-edged notebook of lengths.`}
        lede="It was built for a person who wants yesterday’s millimeters next to today’s, with a plain sentence when the number grows."
      />
      <p>
        Each wound notebook has a label, a site word, and the date you started logging. Each length is a whole number of
        millimeters, the time you recorded it, a note, and an optional filename. That is the whole record.
      </p>
      <p>
        The office can run a job named WOUND_COMPARE. When the compareEnabled flag is on, the job stores whether a length is
        the first, longer, shorter, or the same as the one before it. When the flag is off, the job leaves those stored marks
        alone. The page that shows the latest pair still compares the two numbers you typed.
      </p>
      <p>
        Staff can help with notebooks, lengths, messages, and the journal. They cannot edit roles and they cannot delete
        accounts. Those two actions stay with an admin.
      </p>
      <p>
        Software contact is Imran Ahmed, me@imrandev.bd. The product mail for this install is {brand.supportEmail}.
      </p>
    </article>
  );
}
