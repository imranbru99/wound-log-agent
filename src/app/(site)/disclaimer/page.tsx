import { PageIntro } from "@/components/bits";

export const metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Disclaimer"
        title="A length is not a care plan."
        lede="Measure Note shows a comparison. It does not tell you how to look after a wound."
      />
      <p>
        If the latest length is greater than the previous entry, the page says: contact your clinic. That sentence is the
        entire instruction. There are no treatment steps, no product suggestions, and no reading of photographs.
      </p>
      <p>
        Use the clinic, nurse, or doctor you already have when a number concerns you. This site does not call anyone and it
        is not an emergency service. If you need urgent help, use the local emergency number where you live.
      </p>
    </article>
  );
}
