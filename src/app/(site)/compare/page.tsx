import { ClinicCall, PageIntro } from "@/components/bits";

export const metadata = { title: "Compare" };

export default function ComparePage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Compare"
        title="Latest against the previous entry."
        lede="The page reads two millimeters. The job named WOUND_COMPARE writes a stored mark when the flag allows it."
      />
      <ClinicCall latestMm={26} previousMm={18} />
      <p>
        A first length has no previous entry, so the clinic sentence stays hidden. A later length that is smaller or equal
        also hides it. Only a latest length that is greater than the one before it brings the sentence onto the page.
      </p>
      <p>
        compareEnabled lives in office settings. On means the job updates marks and can leave a notice that repeats the
        clinic sentence. Off means the job skips and leaves stored marks unchanged. The page comparison does not wait for the
        job. It uses the two lengths already saved.
      </p>
      <p>Staff may run the job. They still cannot edit roles or delete users.</p>
    </article>
  );
}
