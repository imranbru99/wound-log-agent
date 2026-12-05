import { PageIntro, Ruler } from "@/components/bits";

export const metadata = { title: "How it works" };

export default function HowPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="How it works"
        title="Three steps, then a comparison."
        lede="Open a wound notebook, type a length, and let the page compare it with the entry before it."
      />
      <Ruler />
      <h2>1. Name the notebook</h2>
      <p>Give it a label, pick a site word, and set the day you started logging. Status is only about whether you are still writing lengths.</p>
      <h2>2. Add millimeters</h2>
      <p>Each length needs a whole number from 1 to 500, a date and time that is not in the future, and an optional note. A filename can sit beside the number.</p>
      <h2>3. Read the latest pair</h2>
      <p>
        The notebook looks at the newest length and the one before it. If the newest is greater, the page says to contact your
        clinic. If it is smaller or the same, that sentence stays off the page.
      </p>
      <h2>4. The job writes the mark</h2>
      <p>
        WOUND_COMPARE stores first, longer, shorter, or same. It runs when compareEnabled is on. If the flag is off, stored
        marks stay as they were, and the page still compares the two millimeters directly.
      </p>
    </article>
  );
}
