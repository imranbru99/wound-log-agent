import { PageIntro } from "@/components/bits";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Terms"
        title="Use the notebook as a notebook."
        lede="Measure Note records numbers you enter. It is not a clinic, and it does not list treatment steps."
      />
      <p>
        You are responsible for the millimeters and notes you type. If a length worries you, contact your clinic. The sentence
        on the page is a comparison of two numbers, not a diagnosis.
      </p>
      <p>
        Do not upload files through this app. The photo field accepts a filename only. Do not put another person’s private
        notes into a notebook unless you are allowed to keep them.
      </p>
      <p>
        Admins may suspend an account that is unused or abusive. Staff may correct a length when their role allows it. Staff
        may not edit roles and may not delete users. Plans and prices on the public page describe the software, not a care
        package.
      </p>
    </article>
  );
}
