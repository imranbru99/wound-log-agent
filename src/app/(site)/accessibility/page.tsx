import { PageIntro } from "@/components/bits";

export const metadata = { title: "Accessibility" };

export default function AccessibilityPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Access"
        title="White paper, clay type, and a keyboard path."
        lede="The notebook is built as plain pages. The clinic sentence is text, not a color alone."
      />
      <p>
        Skip to content is the first focusable control. Forms label every field. The compare sentence includes the two
        millimeter numbers and the words “Contact your clinic,” so the meaning does not depend on the clay border.
      </p>
      <p>
        A theme control switches between white paper and a darker clay night. The choice is stored in this browser. Motion
        is reduced when the operating system asks for that.
      </p>
      <p>If a page blocks you, write through the contact form and name the screen.</p>
    </article>
  );
}
