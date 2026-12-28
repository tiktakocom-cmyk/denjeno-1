import { ADDRESS, CHANNELS, EMAIL, HOURS_SHORT, PHONE } from "../content/contact";
import { BRAND, FOOTER, QUESTIONS } from "../content/site";
import { ArrowLeft, ArrowUp, Bale, LogoMark, Mail, Phone, Telegram, WhatsApp } from "./Icons";
import { SiteLink } from "./ui";

const footerLink =
  "inline-flex min-h-10 items-center text-[0.9375rem] text-mist underline decoration-transparent underline-offset-[0.375rem] transition-colors hover:text-white hover:decoration-brass-soft";

export function Footer() {
  const social = [
    { href: CHANNELS.whatsapp, label: FOOTER.social.whatsapp, icon: <WhatsApp className="size-5" /> },
    { href: CHANNELS.telegram, label: FOOTER.social.telegram, icon: <Telegram className="size-5" /> },
    { href: CHANNELS.bale, label: FOOTER.social.bale, icon: <Bale className="size-5" /> },
    { href: CHANNELS.email, label: FOOTER.social.email, icon: <Mail className="size-5" /> },
  ];

  return (
    <footer className="on-dark bg-forest-deep text-white">
      <div className="shell py-12 md:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.25fr)]">
          <div>
            <a href="#top" aria-label={BRAND.name} className="inline-flex items-center gap-3 rounded-xl">
              <LogoMark className="size-12" />
              <span>
                <span className="block font-display text-[1.75rem] leading-none">{BRAND.name}</span>
                <span className="mt-1.5 block text-xs leading-none text-mist">{BRAND.tagline}</span>
              </span>
            </a>
            <p className="mt-5 max-w-sm text-[0.9375rem] leading-7 text-mist">{FOOTER.about}</p>
            <ul className="mt-5 flex gap-2">
              {social.map((item) => (
                <li key={item.label}>
                  <SiteLink
                    href={item.href}
                    aria-label={item.label}
                    className="grid size-11 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
                  >
                    {item.icon}
                  </SiteLink>
                </li>
              ))}
            </ul>
            <SiteLink href="https://www.google.com/search?sca_esv=7f404297ef90e719&sxsrf=AKL5yDhrQiVwVT6kvdUhh29eoHfxykVMgg:1798489329866&q=site:denjeno.com&tbm=nws&source=lnms&fbs=ACAhTvwdifjn2dKXmjtOfBxVFl_koHVe5RLSnJlTH2QYaq_YVfnwA0k4pzZ9d-ZbRA0e6tx_bOCeM8fujsSep3JnvBLpsc0hOB26zURjrhjv9fCML2Ylgfx6_BB2xzA_HAv7iKr6s_xO76SdWcWRRF2jja9rM_0JFa8mgabTFJyZRAmkCy-T4pSAXkWcqCODUiMQFqz9leWJ&sa=X&ved=2ahUKEwiO2Y3t9vaYAxWb1AIHHSm-PS4Q0pQJegQIGRAB&cshid=1798489374194&biw=1396&bih=639&dpr=1.38" className={`${footerLink} mt-4 gap-2`}>
              <img src="images/google-news.svg" alt="" width="20" height="20" />
              دنج نو در Google News
            </SiteLink>
          </div>

          {FOOTER.columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h3 className="font-bold text-white">{column.title}</h3>
              <ul className="mt-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <SiteLink href={link.href} className={footerLink}>
                      {link.label}
                    </SiteLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h3 className="font-bold text-white">{FOOTER.contactTitle}</h3>
            <a
              href={PHONE.href}
              className="mt-3 inline-flex min-h-11 items-center gap-2.5 text-xl font-extrabold text-brass-soft tabular-nums hover:text-white"
            >
              <Phone className="size-5 shrink-0" />
              <bdi dir="ltr">{PHONE.display}</bdi>
            </a>
            <div className="mt-2 space-y-1.5 text-[0.9375rem] leading-7 text-mist">
              <p>{ADDRESS.officeShort}</p>
              <p>{ADDRESS.workshopShort}</p>
              <p>{HOURS_SHORT}</p>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              <a href={`#${QUESTIONS.contact.id}`} className="btn btn-brass">
                {FOOTER.cta}
                <ArrowLeft className="size-[1.125rem]" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm leading-6 text-mist lg:flex-row lg:items-center lg:justify-between">
          <p>
            {FOOTER.copyright} <span aria-hidden="true">•</span>{" "}
            <SiteLink
              href={FOOTER.imageRights.href}
              className="underline decoration-white/30 underline-offset-[0.375rem] hover:text-white"
            >
              {FOOTER.imageRights.label}
            </SiteLink>
          </p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{FOOTER.region}</span>
            <span aria-hidden="true">•</span>
            <a href={CHANNELS.email} dir="ltr" className="inline-flex min-h-10 items-center hover:text-white">
              {EMAIL}
            </a>
            <span aria-hidden="true">•</span>
            <a href="#top" className="inline-flex min-h-10 items-center gap-1.5 hover:text-white">
              {FOOTER.toTop}
              <ArrowUp className="size-4" />
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
