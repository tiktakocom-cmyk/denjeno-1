import { GOOGLE_RATING } from "../content/contact";
import { TESTIMONIALS, WORKSHOP } from "../content/site";
import { Eye, Star, Target } from "./Icons";

const POINT_ICONS = { eye: Eye, target: Target } as const;

export function Workshop() {
  return (
    <section id="workshop" aria-labelledby="workshop-title" className="on-dark bg-forest py-14 text-white md:py-20">
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-16">
          <div>
            <p className="eyebrow">{WORKSHOP.eyebrow}</p>
            <h2 id="workshop-title" className="h-section mt-3">
              {WORKSHOP.heading}
            </h2>
            <p className="mt-4 leading-8 text-mist">{WORKSHOP.body}</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {WORKSHOP.points.map((point) => {
              const Icon = POINT_ICONS[point.icon];
              return (
                <li key={point.title} className="rounded-2xl border border-brass-line/40 bg-forest-deep p-6">
                  <span className="grid size-11 place-items-center rounded-full border border-brass-line/50 text-brass-soft">
                    <Icon className="size-[1.375rem]" />
                  </span>
                  <h3 className="mt-4 text-lg leading-8 font-bold">{point.title}</h3>
                  <p className="mt-1 text-[0.9375rem] leading-7 text-mist">{point.text}</p>
                </li>
              );
            })}
          </ul>
        </div>

        <div id="testimonials" className="mt-14 border-t border-white/10 pt-12 md:mt-16 md:pt-14">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-10">
            <div>
              <p className="eyebrow">{TESTIMONIALS.eyebrow}</p>
              <h2 className="h-section mt-3">{TESTIMONIALS.heading}</h2>
            </div>
            <p className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 self-start rounded-2xl border border-brass-line/50 bg-forest-deep px-4 py-2 text-sm font-medium sm:rounded-full md:shrink-0 md:self-auto">
              <span aria-hidden="true" className="flex gap-0.5 text-brass-soft">
                {[0, 1, 2, 3, 4].map((index) => (
                  <Star key={index} className="size-3.5" />
                ))}
              </span>
              {GOOGLE_RATING}
            </p>
          </div>

          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.items.map((item) => (
              <li key={item.name}>
                <figure className="flex h-full flex-col justify-between gap-6 rounded-2xl border border-brass-line/40 bg-forest-deep p-6">
                  <blockquote>
                    <p className="leading-8 text-white/90">{item.quote}</p>
                  </blockquote>
                  <figcaption className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="grid size-11 shrink-0 place-items-center rounded-full border border-brass-line/60 bg-forest text-brass-soft font-display text-lg leading-none text-ink"
                    >
                      {item.name.split(/\s+/u).slice(0, 2).map((part) => part.charAt(0)).join("")}
                    </span>
                    <span>
                      <span className="block font-semibold">{item.name}</span>
                      <span className="block text-sm text-mist">{item.role}</span>
                    </span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
