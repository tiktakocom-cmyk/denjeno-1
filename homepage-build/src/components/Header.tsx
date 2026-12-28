import type { ReactNode } from "react";
import { CHANNELS, PHONE } from "../content/contact";
import { BRAND, HEADER, NAV } from "../content/site";
import { useDisclosure } from "../lib/hooks";
import { cn } from "../utils/cn";
import { Bale, ChevronDown, Close, LogoMark, Mail, Menu, Phone, Telegram, WhatsApp } from "./Icons";
import { SiteLink } from "./ui";

const panel =
  "z-50 rounded-2xl border border-line bg-paper p-2 shadow-[0_24px_48px_-24px_rgba(31,36,33,0.4)]";
const row =
  "flex min-h-12 items-center gap-3 rounded-xl px-3 text-[0.9375rem] font-medium text-ink transition-colors hover:bg-linen hover:text-forest";

export function Header() {
  const consult = useDisclosure<HTMLDivElement>();
  const menu = useDisclosure<HTMLDivElement>();

  const channels: { href: string; label: string; icon: ReactNode; detail?: ReactNode }[] = [
    {
      href: PHONE.href,
      label: HEADER.call,
      icon: <Phone className="size-5 text-forest" />,
      detail: (
        <bdi dir="ltr" className="font-semibold text-forest">
          {PHONE.display}
        </bdi>
      ),
    },
    { href: CHANNELS.whatsapp, label: HEADER.whatsapp, icon: <WhatsApp className="size-5" /> },
    { href: CHANNELS.telegram, label: HEADER.telegram, icon: <Telegram className="size-5" /> },
    { href: CHANNELS.bale, label: HEADER.bale, icon: <Bale className="size-5" /> },
    { href: CHANNELS.email, label: HEADER.email, icon: <Mail className="size-5 text-forest" /> },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ivory/95 backdrop-blur-sm">
      <a
        href="#top"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {HEADER.skip}
      </a>

      <div className="shell flex h-[4.5rem] items-center justify-between gap-3">
        <a
          href="#top"
          aria-label={`${BRAND.name} — ${NAV[0].label}`}
          className="flex shrink-0 items-center gap-3 rounded-xl"
        >
          <LogoMark className="size-11" />
          <span className="hidden flex-col min-[380px]:flex">
            <span className="font-display text-[1.625rem] leading-none text-forest">{BRAND.name}</span>
            <span className="mt-1.5 hidden text-xs leading-none text-ink-soft min-[480px]:block">{BRAND.tagline}</span>
          </span>
        </a>

        <nav aria-label={HEADER.mainNav} className="hidden items-center gap-7 lg:flex">
          {NAV.map((item) => (
            <SiteLink
              key={item.label}
              href={item.href}
              aria-current={item.current ? "page" : undefined}
              className={cn(
                "relative py-2 text-[0.9375rem] transition-colors hover:text-forest",
                item.current
                  ? "font-semibold text-forest after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-brass"
                  : "font-medium text-ink-soft",
              )}
            >
              {item.label}
            </SiteLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={PHONE.href}
            className="hidden min-h-11 items-center gap-2 rounded-full px-3 text-[0.9375rem] font-semibold text-forest transition-colors hover:bg-linen xl:inline-flex"
          >
            <Phone className="size-[1.125rem]" />
            <bdi dir="ltr">{PHONE.display}</bdi>
          </a>

          <div ref={consult.ref} className="relative">
            <button
              type="button"
              className="btn btn-primary min-h-11 px-4 py-2 sm:px-5"
              aria-expanded={consult.open}
              aria-controls="consult-menu"
              onClick={() => {
                consult.setOpen((open) => !open);
                menu.setOpen(false);
              }}
            >
              {HEADER.cta}
              <ChevronDown className={cn("size-4 transition-transform", consult.open && "rotate-180")} />
            </button>
            <div
              id="consult-menu"
              hidden={!consult.open}
              className={cn(panel, "fixed inset-x-3 top-[4.75rem] sm:absolute sm:inset-x-auto sm:end-0 sm:top-full sm:mt-2 sm:w-80")}
            >
              <div className="flex items-center justify-between gap-2 py-1 ps-3 pe-1">
                <p className="text-sm font-semibold text-ink-soft">{HEADER.consultTitle}</p>
                <button
                  type="button"
                  aria-label={HEADER.close}
                  onClick={() => consult.setOpen(false)}
                  className="grid size-10 place-items-center rounded-full text-ink-soft transition-colors hover:bg-linen hover:text-forest"
                >
                  <Close className="size-4" />
                </button>
              </div>
              <ul>
                {channels.map((channel) => (
                  <li key={channel.label}>
                    <SiteLink href={channel.href} className={row} onClick={() => consult.setOpen(false)}>
                      {channel.icon}
                      <span>{channel.label}</span>
                      {channel.detail ? <span className="ms-auto">{channel.detail}</span> : null}
                    </SiteLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div ref={menu.ref} className="relative lg:hidden">
            <button
              type="button"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-paper px-3.5 text-[0.9375rem] font-semibold text-forest transition-colors hover:border-forest"
              aria-expanded={menu.open}
              aria-controls="mobile-menu"
              onClick={() => {
                menu.setOpen((open) => !open);
                consult.setOpen(false);
              }}
            >
              {menu.open ? <Close className="size-[1.125rem]" /> : <Menu className="size-[1.125rem]" />}
              <span>{HEADER.menu}</span>
            </button>
            <nav
              id="mobile-menu"
              aria-label={HEADER.mobileNav}
              hidden={!menu.open}
              className={cn(panel, "absolute end-0 top-full mt-2 w-64 max-w-[calc(100vw-1.5rem)]")}
            >
              <ul>
                {NAV.map((item) => (
                  <li key={item.label}>
                    <SiteLink
                      href={item.href}
                      aria-current={item.current ? "page" : undefined}
                      className={cn(row, item.current && "font-semibold text-forest")}
                      onClick={() => menu.setOpen(false)}
                    >
                      {item.label}
                    </SiteLink>
                  </li>
                ))}
                <li className="mt-1 border-t border-line pt-1">
                  <a href={PHONE.href} className={cn(row, "font-semibold text-forest")}>
                    <Phone className="size-5" />
                    <bdi dir="ltr">{PHONE.display}</bdi>
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
