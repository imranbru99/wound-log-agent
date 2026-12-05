import Link from "next/link";
import { ClinicCall, Ruler } from "@/components/bits";
import { prisma } from "@/lib/db";
import { publicBrand } from "@/lib/settings";

export default async function HomePage() {
  const [brand, quotes, plans] = await Promise.all([
    publicBrand(),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" }, take: 3 }),
  ]);

  return (
    <div className="wrap">
      <section className="hero">
        <div>
          <p className="kicker">{brand.notebookName}</p>
          <h1>Write the length. Keep the note.</h1>
          <p className="lede">
            {brand.companyName} is a white page with a clay ruler in the margin. You type a wound length in millimeters and a
            short note. If the latest length is greater than the previous entry, the page says to contact your clinic.
          </p>
          <Ruler />
          <p>
            <Link className="btn" href="/register">
              Open a notebook
            </Link>{" "}
            <Link className="btn btn-ghost" href="/how-it-works">
              See how a length is stored
            </Link>
          </p>
        </div>
        <div className="sample-stack">
          <article className="slip">
            <p className="kicker">Previous entry</p>
            <strong>18 mm</strong>
            <p>2 Dec 2026 · Left shin notebook · left-shin-01.jpg</p>
          </article>
          <article className="slip">
            <p className="kicker">Latest length</p>
            <strong>26 mm</strong>
            <p>5 Dec 2026 · Same edge · left-shin-02.jpg</p>
            <ClinicCall latestMm={26} previousMm={18} />
          </article>
        </div>
      </section>
      <section className="grid-3" style={{ margin: "2rem 0" }}>
        <article className="card">
          <h2>Millimeters</h2>
          <p>The number is a whole millimeter from 1 to 500. The notebook does not convert it into advice.</p>
        </article>
        <article className="card">
          <h2>A filename, not a photo</h2>
          <p>If you want to remember a picture, type the filename. The file is not uploaded and is not read by a vision model.</p>
        </article>
        <article className="card">
          <h2>Compare flag</h2>
          <p>WOUND_COMPARE writes the stored mark when compareEnabled is on. The page still reads the two lengths itself.</p>
        </article>
      </section>
      {quotes.length ? (
        <section style={{ margin: "2rem 0" }}>
          <h2>From people who keep a notebook</h2>
          <div className="grid-3">
            {quotes.map((quote) => (
              <blockquote key={quote.id} className="card">
                <p className="quote">{quote.quote}</p>
                <p>
                  {quote.name}
                  <span className="muted"> · {quote.role}</span>
                </p>
              </blockquote>
            ))}
          </div>
        </section>
      ) : null}
      {plans.length ? (
        <section style={{ margin: "2rem 0 3rem" }}>
          <h2>Plans</h2>
          <div className="grid-3">
            {plans.map((plan) => (
              <article key={plan.id} className="card">
                <h3>{plan.name}</h3>
                <p>
                  <strong>{plan.price}</strong> {plan.period}
                </p>
                <p>{plan.description}</p>
              </article>
            ))}
          </div>
          <p>
            <Link href="/pricing">Read the full plans</Link>
          </p>
        </section>
      ) : null}
    </div>
  );
}
