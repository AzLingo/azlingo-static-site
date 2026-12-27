import Link from "next/link";
import type { Dictionary } from "@/i18n/get-dictionary";
export default function Plans({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: string;
}) {
  const d = dict.plans;
  return (
    <section id="plans" className="frame block-space">
      <div className="section-heading">
        <h2>{d.title}</h2>
        <p>{d.subtitle}</p>
      </div>
      <div className="plans">
        {d.items.map((plan, i) => (
          <article key={plan.name} className={plan.badge ? "recommended" : ""}>
            {plan.badge && <strong>{d.bestSelling}</strong>}
            <h3 className="flex gap-2 items-center">
              <img
                width="40"
                height="36"
                src={`/images/voice/plan-${i}.svg`}
                alt=""
              />
              {plan.name}
            </h3>
            <p>{plan.audience}</p>
            <div>
              <b>{plan.price}</b> {/\d/.test(plan.price) && d.perMonth}
            </div>
            <Link
              className={`action ${plan.badge ? "primary" : "secondary"}`}
              href={`/${locale}/talk-to-sales`}
            >
              {plan.cta}
            </Link>
            <ul>
              {plan.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
