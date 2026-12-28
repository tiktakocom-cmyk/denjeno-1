import { useState } from "react";
import {
  FEATURED_PROJECTS,
  PORTFOLIO,
  PROJECT_CARDS,
  type Category,
  type FeaturedProject,
  type Filter,
} from "../content/site";
import { toFa } from "../lib/format";
import { cn } from "../utils/cn";
import { ArrowLeft } from "./Icons";
import { Over, Picture, SectionIntro, SiteLink } from "./ui";

function BeforeAfterCase({ project }: { project: FeaturedProject }) {
  const ratio = project.shape === "portrait" ? "aspect-[3/4]" : "aspect-[4/3]";
  return (
    <article className="mt-8 overflow-hidden rounded-2xl border border-line bg-paper">
      <div className="flex flex-col gap-4 p-6 md:flex-row md:items-end md:justify-between md:gap-10 md:p-8">
        <div className="max-w-2xl">
          <Over>{project.over}</Over>
          <h3 className="mt-2 text-xl leading-8 font-bold text-ink md:text-2xl md:leading-9">{project.title}</h3>
          <p className="mt-2 leading-7 text-ink-soft">{project.text}</p>
        </div>
        <SiteLink
          href={project.href}
          aria-label={`${PORTFOLIO.detailCta}: ${project.title}`}
          className="link-arrow min-h-11 shrink-0"
        >
          {PORTFOLIO.detailCta}
          <ArrowLeft className="size-4" />
        </SiteLink>
      </div>
      <div className="grid grid-cols-2 gap-px border-t border-line bg-line lg:grid-cols-4">
        {project.shots.map((shot) => {
          const after = shot.stage === "after";
          return (
            <figure key={shot.caption} className={cn("flex flex-col", after ? "bg-forest" : "bg-linen")}>
              <Picture photo={shot.photo} alt={shot.alt} ratio={ratio} />
              <figcaption
                className={cn(
                  "flex flex-1 items-center justify-between gap-2 px-3 py-2.5 text-[0.8125rem] leading-5 font-medium",
                  after ? "text-white" : "text-ink-soft",
                )}
              >
                <span>{shot.caption}</span>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                    after ? "bg-brass-soft text-ink" : "border border-line bg-paper text-ink",
                  )}
                >
                  {after ? PORTFOLIO.after : PORTFOLIO.before}
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </article>
  );
}

export function Portfolio() {
  const [filter, setFilter] = useState<Filter>("all");
  const matches = (category: Category) => filter === "all" || category === filter;

  const cards = PROJECT_CARDS.filter((project) => matches(project.category));
  const [first, second] = FEATURED_PROJECTS;
  const shown = cards.length + FEATURED_PROJECTS.filter((project) => matches(project.category)).length;

  return (
    <section id="portfolio" aria-labelledby="portfolio-title" className="border-b border-line bg-linen py-14 md:py-20">
      <div className="shell">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <SectionIntro eyebrow={PORTFOLIO.eyebrow} title={PORTFOLIO.heading} titleId="portfolio-title" />
          <div
            role="group"
            aria-label={PORTFOLIO.filterLabel}
            className="flex flex-wrap gap-2 lg:shrink-0 lg:flex-nowrap"
          >
            {PORTFOLIO.filters.map((option) => {
              const active = filter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(option.value)}
                  className={cn(
                    "min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors",
                    active
                      ? "border-forest bg-forest text-white"
                      : "border-line bg-paper text-ink hover:border-forest hover:text-forest",
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
        <p role="status" className="sr-only">
          {`نمایش ${toFa(shown)} پروژه منتخب`}
        </p>

        {matches(first.category) ? <BeforeAfterCase project={first} /> : null}

        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((project) => (
            <li key={project.id}>
              <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-paper transition-colors hover:border-brass-line has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-forest">
                <Picture
                  photo={project.photo}
                  alt={project.alt}
                  ratio="aspect-[4/3]"
                  imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="flex flex-1 flex-col p-5">
                  <Over>{project.over}</Over>
                  <h3 className="mt-1.5 text-lg leading-8 font-bold text-ink">
                    <SiteLink href={project.href} className="outline-none after:absolute after:inset-0">
                      {project.title}
                    </SiteLink>
                  </h3>
                  <p className="mt-1.5 text-[0.9375rem] leading-7 text-ink-soft">{project.text}</p>
                  <p aria-hidden="true" className="link-arrow mt-auto pt-4">
                    {PORTFOLIO.detailCta}
                    <ArrowLeft className="size-4" />
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ul>

        {matches(second.category) ? <BeforeAfterCase project={second} /> : null}

        <div className="mt-10 flex justify-center">
          <SiteLink href={PORTFOLIO.archive.href} className="btn btn-outline px-6">
            {PORTFOLIO.archive.label}
            <ArrowLeft className="size-[1.125rem]" />
          </SiteLink>
        </div>
      </div>
    </section>
  );
}
