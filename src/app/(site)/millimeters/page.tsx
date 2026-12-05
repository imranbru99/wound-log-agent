import { PageIntro, Ruler } from "@/components/bits";

export const metadata = { title: "Millimeters" };

export default function MillimetersPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Millimeters"
        title="Read the ruler, then type the number."
        lede="Measure Note stores whole millimeters. It does not store fractions, and it does not tell you where to place a ruler."
      />
      <Ruler />
      <p>
        A millimeter is the small mark on a metric ruler. If you measure 26 of those marks along the long edge you are
        logging, you type 26. The notebook accepts 1 through 500.
      </p>
      <p>
        Use the same edge each time if you want the comparison to mean something to you. The software only knows the numbers
        you type. It cannot see the ruler, the room, or a photograph.
      </p>
      <p>The time you enter should be when you took the length, and it cannot sit in the future.</p>
    </article>
  );
}
