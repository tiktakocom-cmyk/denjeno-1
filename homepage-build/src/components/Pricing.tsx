import { OPTIONS, PLANS, QUESTIONS, type Plan, type ProjectTypeValue } from "../content/site";
import { cn } from "../utils/cn";
import { ArrowLeft, Check } from "./Icons";

type PricingProps = {
  /** Pre-selects «نوع پروژه» in the contact form when a plan is chosen. */
  onPickProjectType: (value: ProjectTypeValue) => void;
};

function PlanCard({ plan, onPickProjectType }: { plan: Plan } & PricingProps) {
  const featured = plan.featured;
  return (
    <article
      className={cn(
        "flex w-full flex-col rounded-3xl border p-6 md:p-7",
        featured
          ? "on-dark border-forest bg-forest text-white shadow-[0_28px_56px_-32px_rgba(20,40,32,0.7)]"
          : "border-line bg-paper",
      )}
    >
      <p
        className={cn(
          "self-start rounded-full px-3 py-1 text-xs leading-5 font-semibold",
          featured ? "bg-brass-soft text-ink" : "bg-linen text-brass-deep",
        )}
      >
        {plan.tag}
      </p>
      <h3 className="mt-4 text-xl leading-8 font-bold">{plan.title}</h3>

      <p className="mt-3 flex flex-wrap items-baseline gap-x-2">
        <span data-price-role={featured ? "plan" : undefined} className={cn("font-display text-[2.125rem] leading-[1.3]", featured ? "text-brass-soft" : "text-forest")}>
          {plan.price.amount}
        </span>
        {plan.price.unit ? (
          <>
            {" "}
            <span className="text-lg font-semibold">{plan.price.unit}</span>
          </>
        ) : null}
      </p>
      {plan.price.note ? <p className="mt-1 text-sm leading-6 text-mist">{plan.price.note}</p> : null}
      {featured ? (
        <a href={`#${QUESTIONS.estimate.id}`} className="link-arrow mt-2 min-h-11 self-start">
          {OPTIONS.estimatorLink}
          <ArrowLeft className="size-4 -rotate-90" />
        </a>
      ) : null}

      <ul className={cn("mt-5 space-y-2.5 border-t pt-5", featured ? "border-white/15" : "border-line")}>
        {plan.features.map((feature) => (
          <li key={feature} className="flex gap-2.5 text-[0.9375rem] leading-7">
            <Check className={cn("mt-1.5 size-4 shrink-0", featured ? "text-brass-soft" : "text-brass")} />
            <span className={featured ? "text-white/90" : "text-ink-soft"}>{feature}</span>
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-7">
        <a
          href={`#${QUESTIONS.contact.id}`}
          data-plan={plan.plan}
          onClick={() => {
            if (plan.projectType) onPickProjectType(plan.projectType);
          }}
          className={cn("btn w-full", featured ? "btn-brass" : "btn-outline")}
        >
          {plan.cta}
        </a>
      </div>
    </article>
  );
}

export function Pricing({ onPickProjectType }: PricingProps) {
  return (
    <section
      id={QUESTIONS.options.id}
      aria-labelledby="pricing-title"
      className="border-b border-line py-14 md:py-20"
    >
      <div className="shell">
        <div className="max-w-3xl">
          <p className="eyebrow">{OPTIONS.eyebrow}</p>
          <h2 id="pricing-title" className="h-section mt-3">
            {QUESTIONS.options.text}
          </h2>
          <p className="answer mt-4">{OPTIONS.answer}</p>
          <p className="mt-2 leading-8 text-ink-soft">{OPTIONS.body}</p>
        </div>

        <ul className="mt-10 grid gap-5 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <li key={plan.id} id={plan.id} className="flex">
              <PlanCard plan={plan} onPickProjectType={onPickProjectType} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
