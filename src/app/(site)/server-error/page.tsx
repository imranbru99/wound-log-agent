import { PageIntro } from "@/components/bits";

export const metadata = { title: "Something went wrong" };

export default function ServerErrorPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Notebook"
        title="This screen explains a failed page."
        lede="Measure Note does not publish a numeric error route. If a desk page fails, use Try again on that page or come back here to read what the failure means."
      />
      <p>
        A failed page does not change your lengths. It does not send a message to a clinic. It does not list treatment steps.
        If you were saving a length, open the notebook again and check whether the row is there before you type it a second
        time.
      </p>
    </article>
  );
}
