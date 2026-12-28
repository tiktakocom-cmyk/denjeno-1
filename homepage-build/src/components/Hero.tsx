import { Fragment } from "react";
import { HERO, PAYMENT_STAGES, QUESTIONS, TRUST } from "../content/site";
import { toFa } from "../lib/format";
import { ArrowLeft, Award, Invoice, Ruler, ShieldCheck, Workshop } from "./Icons";
import { Picture, SiteLink } from "./ui";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="home-yalda-hero border-b border-line">
      <div className="shell grid gap-10 py-10 md:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:items-center lg:gap-14 lg:py-16">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-paper py-1.5 ps-3 pe-4 text-[0.8125rem] leading-6 font-semibold text-brass-deep">
            <Ruler className="size-4 shrink-0" />
            {HERO.eyebrow}
          </p>

          <h1
            id="hero-title"
            className="mt-5 font-display text-[clamp(2rem,1.05rem+3.6vw,3rem)] leading-[1.3] text-ink lg:text-[clamp(2.25rem,3.75vw,3rem)]"
          >
            <span className="block">{HERO.titleLines[0]}</span>{" "}
            <span className="block text-forest">{HERO.titleLines[1]}</span>
          </h1>

          <p className="mt-5 max-w-xl text-[1.0625rem] leading-8 text-ink-soft">{HERO.body}</p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a href={HERO.primaryCta.href} className="btn btn-primary px-6">
              {HERO.primaryCta.label}
              <ArrowLeft className="size-[1.125rem]" />
            </a>
            <SiteLink href={HERO.secondaryCta.href} className="btn btn-outline px-6">
              {HERO.secondaryCta.label}
            </SiteLink>
          </div>

          {/* Jump links to the three question-led sections */}
          <nav aria-labelledby="hero-questions" className="mt-9 border-t border-line pt-5">
            <p id="hero-questions" className="text-sm font-semibold text-ink-soft">
              {HERO.questionsLabel}
            </p>
            <ul className="mt-1">
              {Object.values(QUESTIONS).map((question) => (
                <li key={question.id} className="border-b border-line/70 last:border-b-0">
                  <a
                    href={`#${question.id}`}
                    className="group flex min-h-11 items-center justify-between gap-3 py-2 text-[0.9375rem] font-medium text-ink transition-colors hover:text-forest"
                  >
                    <span>{question.text}</span>
                    <ArrowLeft className="size-4 shrink-0 -rotate-90 text-brass-deep transition-transform group-hover:translate-y-0.5" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="grid gap-3">
          <figure className="overflow-hidden rounded-2xl border border-line bg-paper">
            <Picture photo={HERO.main.photo} alt={HERO.main.alt} ratio="aspect-[16/9]" eager priority imgClassName="object-right-bottom" />
            <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-line px-4 py-3">
              <span className="text-[0.9375rem] font-semibold text-ink">{HERO.main.caption}</span>
              <span className="text-sm font-medium text-brass-deep">{HERO.main.tag}</span>
            </figcaption>
          </figure>
          <div className="grid grid-cols-3 gap-3">
            {HERO.tiles.map((tile) => (
              <figure key={tile.caption} className="overflow-hidden rounded-xl border border-line bg-paper">
                <Picture photo={tile.photo} alt={tile.alt} ratio="aspect-[4/3]" eager />
                <figcaption className="border-t border-line px-2 py-2 text-center text-xs leading-5 font-medium text-ink">
                  {tile.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const TRUST_ICONS = { award: Award, workshop: Workshop, invoice: Invoice, shield: ShieldCheck } as const;
const STAGE_COLORS = ["bg-forest", "bg-brass", "bg-brass-soft"];

/** «۶۰٪ قرارداد، ۳۰٪ نصب، ۱۰٪ تحویل» — plus the same split drawn to scale. */
function PaymentSplit() {
  return (
    <>
      <p className="mt-0.5 leading-7 font-bold text-ink">
        {PAYMENT_STAGES.map((stage, index) => (
          <Fragment key={stage.label}>
            {index > 0 ? "، " : null}
            <span className="whitespace-nowrap">
              <bdi dir="ltr">{toFa(stage.percent)}٪</bdi> {stage.label}
            </span>
          </Fragment>
        ))}
      </p>
      <span aria-hidden="true" className="mt-2 flex h-1.5 max-w-60 gap-0.5 overflow-hidden rounded-full">
        {PAYMENT_STAGES.map((stage, index) => (
          <span key={stage.label} className={STAGE_COLORS[index]} style={{ flex: `${stage.percent} 0 0` }} />
        ))}
      </span>
    </>
  );
}

export function Trust() {
  return (
    <section id="home-trust" aria-label={TRUST.label} className="border-b border-line bg-linen">
      <div className="shell">
        <ul className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {TRUST.items.map((item) => {
            const Icon = TRUST_ICONS[item.icon];
            return (
              <li
                key={item.over}
                className="flex gap-4 bg-linen py-6 sm:odd:pe-6 sm:even:ps-6 lg:px-6 lg:py-8 lg:first:ps-0 lg:last:pe-0"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-full border border-brass-line/50 bg-paper text-brass-deep">
                  <Icon className="size-[1.375rem]" />
                </span>
                <div className="min-w-0">
                  <p className="text-[0.8125rem] leading-5 font-semibold text-brass-deep">{item.over}</p>
                  {item.title ? <p className="mt-0.5 leading-7 font-bold text-ink">{item.title}</p> : <PaymentSplit />}
                  <p className="mt-1 text-sm leading-6 text-ink-soft">{item.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
