import { PageIntro } from "@/components/bits";

export const metadata = { title: "FAQ" };

const FAQ = [
  ["What do I type?", "A whole number of millimeters, the time, and a note. A filename is optional."],
  ["When does the page mention a clinic?", "When the latest length on a wound is greater than the previous entry."],
  ["Does a shorter length hide the sentence?", "Yes. The sentence follows the latest pair only. An older increase stays in the history as a stored mark."],
  ["What is compareEnabled?", "A setting. When it is on, the WOUND_COMPARE job writes stored marks. When it is off, the job leaves stored marks unchanged."],
  ["Are photos analyzed?", "No. You type a filename such as left-shin-02.jpg. The file is not uploaded and is not shown to a vision model."],
  ["Can staff delete my account?", "No. Only an admin with the delete permission can remove an account."],
  ["Can staff change my role?", "No. Role edits stay with an admin."],
  ["Is this medical advice?", "No. The notebook does not list treatment steps."],
];

export default function FaqPage() {
  return (
    <article className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro kicker="FAQ" title="Short answers." lede="If your question is about care, ask your clinic. These answers are about the notebook." />
      {FAQ.map(([question, answer]) => (
        <section key={question} className="card" style={{ marginBottom: "0.8rem" }}>
          <h2>{question}</h2>
          <p>{answer}</p>
        </section>
      ))}
    </article>
  );
}
