import type { ReactNode } from "react";
import {
  ADDRESS,
  CHANNELS,
  FORM_ENDPOINT,
  HOURS_SENTENCE,
  HOURS_SHORT,
  MAP_URL,
  PHONE,
} from "../content/contact";
import { CONTACT, PROJECT_TYPES, QUESTIONS, REPLY_CHANNELS, type ProjectTypeValue } from "../content/site";
import { type FormStatus } from "../lib/contactForm";
import { toFa } from "../lib/format";
import { cn } from "../utils/cn";
import { ArrowLeft, Bale, Check, Mail, MapPin, Phone, Send, Telegram, WhatsApp } from "./Icons";
import { SiteLink } from "./ui";

type ContactProps = {
  projectType: ProjectTypeValue;
};

const STATUS_STYLES: Record<FormStatus["type"], string> = {
  pending: "border-line bg-linen text-ink",
  success: "border-forest/40 bg-[#eef4f0] text-forest",
  warning: "border-[#b45309]/50 bg-[#fdf4e3] text-[#7a3d06]",
  error: "border-[#b3261e]/50 bg-[#fcefee] text-[#8f1d17]",
};

function Way({ index, title, children }: { index: number; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-4 bg-paper p-5">
      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 place-items-center rounded-full bg-linen font-display text-xl leading-none text-brass-deep"
      >
        {toFa(index)}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="leading-9 font-bold text-ink">{title}</h3>
        {children}
      </div>
    </li>
  );
}

export function Contact({ projectType }: ContactProps) {
  const form = CONTACT.form;
  const messengers = [
    { href: CHANNELS.whatsapp, label: CONTACT.channelLabels.whatsapp, icon: <WhatsApp className="size-5" /> },
    { href: CHANNELS.telegram, label: CONTACT.channelLabels.telegram, icon: <Telegram className="size-5" /> },
    { href: CHANNELS.bale, label: CONTACT.channelLabels.bale, icon: <Bale className="size-5" /> },
    { href: CHANNELS.email, label: CONTACT.channelLabels.email, icon: <Mail className="size-5 text-forest" /> },
  ];

  return (
    <section id={QUESTIONS.contact.id} aria-labelledby="contact-title" className="bg-linen py-14 md:py-20">
      <div className="shell grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14">
        <div>
          <p className="eyebrow">{CONTACT.eyebrow}</p>
          <h2 id="contact-title" className="h-section mt-3">
            {QUESTIONS.contact.text}
          </h2>
          <p className="answer mt-4">
            {CONTACT.answerLead}{" "}
            <a
              href={PHONE.href}
              className="font-bold whitespace-nowrap text-forest underline decoration-brass-line underline-offset-[0.375rem] hover:decoration-forest"
            >
              <bdi dir="ltr">{PHONE.display}</bdi>
            </a>
            {CONTACT.answerRest} {HOURS_SENTENCE}
          </p>

          <ol className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-line bg-line">
            <Way index={1} title={CONTACT.ways.call}>
              <a
                href={PHONE.href}
                className="mt-1 inline-flex min-h-11 items-center gap-2.5 text-2xl font-extrabold text-forest tabular-nums hover:text-forest-deep"
              >
                <Phone className="size-5 shrink-0" />
                <bdi dir="ltr">{PHONE.display}</bdi>
              </a>
              <p className="text-sm leading-6 text-ink-soft">{HOURS_SHORT}</p>
            </Way>
            <Way index={2} title={CONTACT.ways.messengers}>
              <ul className="mt-2 flex flex-wrap gap-2">
                {messengers.map((item) => (
                  <li key={item.label}>
                    <SiteLink
                      href={item.href}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-paper px-4 text-sm font-semibold text-ink transition-colors hover:border-forest hover:text-forest"
                    >
                      {item.icon}
                      {item.label}
                    </SiteLink>
                  </li>
                ))}
              </ul>
            </Way>
            <Way index={3} title={CONTACT.ways.form}>
              <p className="text-sm leading-6 text-ink-soft">{CONTACT.ways.formHint}</p>
              <a href="#home-contact-form" className="link-arrow mt-2 min-h-11 lg:hidden">
                {CONTACT.ways.formLink}
                <ArrowLeft className="size-4 -rotate-90" />
              </a>
            </Way>
          </ol>

        </div>

        <div className="grid gap-7 self-start">
          <div className="rounded-3xl border border-line bg-paper p-5 sm:p-6 md:p-8">
          <p className="eyebrow">{form.eyebrow}</p>
          <h3 className="mt-3 text-xl leading-8 font-bold text-ink md:text-2xl md:leading-9">{form.heading}</h3>

          {/* Without JavaScript the form still posts to the same endpoint, with native validation. */}
          <form
            id="home-contact-form"
            action={FORM_ENDPOINT}
            method="post"
            className="mt-6 grid gap-5"


          >
            <input type="hidden" name="source" value="home" />
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="home-name" className="field-label">
                  {form.name}
                </label>
                <input

                  id="home-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  placeholder={form.namePlaceholder}




                  className="field"
                />
              </div>
              <div>
                <label htmlFor="home-phone" className="field-label">
                  {form.phone}
                </label>
                <input

                  id="home-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  dir="ltr"
                  required
                  placeholder={form.phonePlaceholder}





                  className="field text-end placeholder:text-end"
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="home-project" className="field-label">
                  {form.projectType}
                </label>
                <select
                  id="home-project"
                  defaultValue={projectType}
                  name="projectType"


                  className="field"
                >
                  {PROJECT_TYPES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="home-channel" className="field-label">
                  {form.channel}
                </label>
                <select
                  id="home-channel"
                  defaultValue={REPLY_CHANNELS[0].value}
                  name="preferredChannel"


                  className="field"
                >
                  {REPLY_CHANNELS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="home-message" className="field-label">
                {form.message}
              </label>
              <textarea
                id="home-message"
                name="message"
                rows={3}
                placeholder={form.messagePlaceholder}


                className="field"
              />
            </div>

            {/* Honeypot: people never see or reach it; bots that tick it are discarded server-side. */}
            <input
              type="checkbox"
              name="botcheck"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"


              className="absolute -start-[9999px] size-px opacity-0"
            />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button type="submit" className="btn btn-primary px-6">
                <Send className="size-[1.125rem] -scale-x-100" />
                {form.submit}
              </button>
              <p className="text-sm leading-6 text-ink-soft">{form.note}</p>
            </div>

            <div id="home-contact-status" role="status"></div>
            <template id="home-contact-status-template">
              {Object.entries(STATUS_STYLES).map(([type, style]) => (
                <p key={type} data-status-type={type} className={cn("flex items-start gap-2.5 rounded-xl border px-4 py-3 text-[0.9375rem] leading-7", style)}>
                  {type === "success" ? <Check className="mt-1 size-5 shrink-0" /> : null}<span />
                </p>
              ))}
            </template>
            <template id="home-contact-error-template">
              <p className="mt-1.5 text-sm leading-6 text-[#8f1d17]" />
            </template>
            <template id="home-contact-fallback-template">
              <div id="home-contact-fallback" className="rounded-xl border border-line bg-linen p-4">
                <p className="text-[0.9375rem] leading-7 text-ink">{form.fallbackText}</p>
                <SiteLink id="home-contact-wa" href={CHANNELS.whatsapp} className="btn btn-primary mt-3">
                  <WhatsApp className="size-5" />
                  {form.fallbackCta}
                </SiteLink>
                <p className="mt-3 text-sm leading-6 text-ink-soft">{form.fallbackCall}</p>
              </div>
            </template>
          </form>
          </div>

          <div className="flex gap-3.5 px-1">
            <MapPin className="mt-1 size-5 shrink-0 text-brass-deep" />
            <div className="text-[0.9375rem] leading-7">
              <p className="font-bold text-ink">{CONTACT.addressTitle}</p>
              <p className="text-ink-soft">{ADDRESS.office}</p>
              <p className="text-ink-soft">{ADDRESS.workshop}</p>
              <SiteLink href={MAP_URL} className="btn btn-outline mt-2 w-fit">
                {CONTACT.map}
                <ArrowLeft className="size-4" />
              </SiteLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
