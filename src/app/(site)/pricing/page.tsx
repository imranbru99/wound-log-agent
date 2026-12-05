import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";

export const metadata = { title: "Plans" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <article className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Plans"
        title="Pay for the notebook, not for advice."
        lede="Every plan stores millimeters and notes. None of them add treatment steps."
      />
      <div className="grid-3">
        {plans.map((plan) => (
          <article key={plan.id} className="card" style={plan.highlighted ? { borderColor: "var(--clay)" } : undefined}>
            <h2>{plan.name}</h2>
            <p>
              <strong>{plan.price}</strong> <span className="muted">{plan.period}</span>
            </p>
            <p>{plan.description}</p>
            <ul>
              {plan.features.split("\n").filter(Boolean).map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </article>
  );
}
