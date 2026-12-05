import { PageIntro } from "@/components/bits";
import { SITES } from "@/lib/sites";

export const metadata = { title: "Site words" };

export default function SiteWordsPage() {
  return (
    <article className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Site words"
        title="A location word, nothing more."
        lede="Pick a word so notebooks can be grouped. The word does not describe care and it is not a diagram."
      />
      <ul className="grid-3" style={{ listStyle: "none", padding: 0 }}>
        {SITES.map((site) => (
          <li key={site.key} className="card">
            <strong>{site.label}</strong>
            <p className="muted">Stored as {site.key}</p>
          </li>
        ))}
      </ul>
    </article>
  );
}
