import { MAGAZINE, SERVICES } from "../content/site";
import { ArrowLeft } from "./Icons";
import { Over, SectionIntro, SiteLink } from "./ui";

type LinkCard = { over: string; title: string; text: string; href: string; image: string };

/**
 * Ruled grid of link cards. The title is the link (stretched over the whole
 * card), so each card has one clear, unique link name.
 */
function LinkCardGrid({ items, cta }: { items: readonly LinkCard[]; cta: string }) {
  return (
    <ul className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <li
          key={item.title}
          className="group relative flex flex-col bg-paper p-6 transition-colors hover:bg-ivory has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 has-[a:focus-visible]:outline-forest"
        >
          <div className="mb-4 aspect-[16/10] overflow-hidden rounded-xl bg-linen">
            <img src={item.image} alt="" loading="lazy" decoding="async" className="size-full object-cover object-center" />
          </div>
          <Over>{item.over}</Over>
          <h3 className="mt-2 text-xl leading-8 font-bold text-ink">
            <SiteLink href={item.href} className="outline-none after:absolute after:inset-0">
              {item.title}
            </SiteLink>
          </h3>
          <p className="mt-2 text-[0.9375rem] leading-7 text-ink-soft">{item.text}</p>
          <p aria-hidden="true" className="link-arrow mt-auto pt-6">
            {cta}
            <ArrowLeft className="size-4" />
          </p>
        </li>
      ))}
    </ul>
  );
}

export function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="border-b border-line py-14 md:py-20">
      <div className="shell">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <SectionIntro eyebrow={SERVICES.eyebrow} title={SERVICES.heading} titleId="services-title">
            <p className="mt-4 leading-8 text-ink-soft">{SERVICES.body}</p>
          </SectionIntro>
          <SiteLink href={SERVICES.allLink.href} className="link-arrow min-h-11 shrink-0">
            {SERVICES.allLink.label}
            <ArrowLeft className="size-4" />
          </SiteLink>
        </div>
        <LinkCardGrid items={SERVICES.items} cta={SERVICES.itemCta} />
      </div>
    </section>
  );
}

export function Magazine() {
  return (
    <section id="magazine" aria-labelledby="magazine-title" className="border-b border-line py-14 md:py-20">
      <div className="shell">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <SectionIntro eyebrow={MAGAZINE.eyebrow} title={MAGAZINE.heading} titleId="magazine-title" />
          <SiteLink href={MAGAZINE.allLink.href} className="link-arrow min-h-11 shrink-0">
            {MAGAZINE.allLink.label}
            <ArrowLeft className="size-4" />
          </SiteLink>
        </div>
        <LinkCardGrid items={MAGAZINE.items} cta={MAGAZINE.itemCta} />
      </div>
    </section>
  );
}
