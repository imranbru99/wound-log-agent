import { PageIntro } from "@/components/bits";

export const metadata = { title: "What is stored" };

export default function RecordPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Record"
        title="The fields on a length."
        lede="Every saved length is a row. There is no hidden image and no hidden care plan."
      />
      <ul>
        <li>Millimeters, as a whole number from 1 to 500.</li>
        <li>The date and time you recorded it.</li>
        <li>A note of up to 500 characters.</li>
        <li>An optional photo filename.</li>
        <li>A compare mark: waiting, first, longer, shorter, or same.</li>
        <li>The wound notebook it belongs to, including that notebook’s site word.</li>
      </ul>
      <p>You can download the same columns as CSV from the desk after you sign in.</p>
    </article>
  );
}
