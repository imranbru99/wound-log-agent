import { PageIntro } from "@/components/bits";

export const metadata = { title: "Logging guide" };

export default function GuidePage() {
  return (
    <article className="prose">
      <PageIntro
        kicker="Guide"
        title="How to log a length."
        lede="Stay with the number, the time, the note, and an optional filename. Do not look here for treatment steps."
      />
      <ol>
        <li>Open or create a wound notebook and pick a site word.</li>
        <li>Add a length in whole millimeters, between 1 and 500.</li>
        <li>Set the time you measured. Future times are rejected.</li>
        <li>Write a note in your own words. A filename such as left-shin-02.jpg is optional.</li>
        <li>Open the notebook. If the latest length is greater than the previous entry, the page says to contact your clinic.</li>
      </ol>
      <p>
        The stored mark may say “waiting” until WOUND_COMPARE runs. If compareEnabled is off, the job will not change that
        mark. The clinic sentence on the page still comes from the two millimeter numbers.
      </p>
    </article>
  );
}
