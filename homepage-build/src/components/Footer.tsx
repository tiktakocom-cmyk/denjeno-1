import { ADDRESS, CHANNELS, EMAIL, HOURS_SHORT, MAP_URL, PHONE } from "../content/contact";
import { BRAND, FOOTER, QUESTIONS } from "../content/site";
import { ArrowLeft, ArrowUp, Bale, LogoMark, Mail, MapPin, Phone, Telegram, WhatsApp } from "./Icons";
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
            <ul className="mt-4">
              {FOOTER.google.map((item) => (
                <li key={item.label}>
                  <SiteLink href={item.href} className={footerLink}>
                    {item.label}
                  </SiteLink>
                </li>
              ))}
            </ul>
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
              <SiteLink href={MAP_URL} className="link-arrow min-h-11">
                <MapPin className="size-4" />
                {FOOTER.map}
              </SiteLink>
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
      <div className="homepage-preserved-badges shell flex flex-wrap gap-3 pb-6" dangerouslySetInnerHTML={{ __html: "<a href=\"https://www.google.com/preferences/favorites?q=denjeno.com\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded-full bg-light-surface-container-lowest text-light-on-surface hover:opacity-95 transition-opacity w-fit\"><svg class=\"w-4 h-4 shrink-0\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#4285F4\" d=\"M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z\"></path><path fill=\"#34A853\" d=\"M12 24c3.2 0 6-1.1 8-3l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1C3.3 21.3 7.3 24 12 24z\"></path><path fill=\"#FBBC05\" d=\"M5.3 14.2c-.2-.7-.4-1.4-.4-2.2s.1-1.5.4-2.2V6.7H1.3C.5 8.3 0 10.1 0 12s.5 3.7 1.3 5.3l4-3.1z\"></path><path fill=\"#EA4335\" d=\"M12 4.8c1.8 0 3.4.6 4.6 1.8l3.4-3.4C18 1.2 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.7l4 3.1c.9-2.9 3.6-5 6.7-5z\"></path></svg><span class=\"font-label text-label-sm font-semibold\">منبع برگزیده در گوگل</span><span class=\"px-2 py-0.5 rounded-full bg-light-surface-container-low font-mono text-label-sm text-light-secondary\" dir=\"ltr\">Favorites</span></a><a href=\"https://news.google.com/search?q=site%3Adenjeno.com&hl=en-US&gl=US&ceid=US%3Aen\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded-full bg-light-surface-container-lowest text-light-on-surface hover:opacity-95 transition-opacity w-fit\"><img src=\"images/google-news.svg\" alt=\"\" width=\"20\" height=\"20\" class=\"w-5 h-5 shrink-0\"><span class=\"font-label text-label-sm font-semibold\">دنج نو در Google News</span></a><a href=\"https://nshn.ir/157bvSaENxFTc8\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"inline-flex w-fit items-center gap-2 rounded-full border border-light-on-primary/25 bg-light-on-primary/10 px-gutter-md py-2 font-label text-label-lg text-light-on-primary hover:bg-light-on-primary/20 transition-colors\">\n                <img src=\"images/neshan-icon.png\" alt=\"\" width=\"24\" height=\"24\" loading=\"lazy\" decoding=\"async\" class=\"h-6 w-6 shrink-0 rounded-full bg-white object-contain\">\n                <span>مسیریابی در نشان</span>\n              </a>" }} />
    </footer>
  );
}
