import { FAQ, FAQ_HEADING, type FaqItem } from "../content/faq";
import { FAQ_SECTION, QUESTIONS } from "../content/site";
import { ArrowLeft } from "./Icons";

/** The answer text exactly as in the schema; one phrase may be rendered as a link. */
function Answer({ item }: { item: FaqItem }) {
  const { answer, link } = item;
  const at = link ? answer.indexOf(link.text) : -1;
  if (!link || at === -1) return <>{answer}</>;
  return (
    <>
      {answer.slice(0, at)}
      <a
        href={link.href}
        className="font-semibold text-forest underline decoration-brass-line underline-offset-[0.375rem] hover:decoration-forest"
      >
        {link.text}
      </a>
      {answer.slice(at + link.text.length)}
    </>
  );
}

export function Faq() {
  return (
    <section id="home-faq" aria-labelledby="home-faq-title" className="border-b border-line py-14 md:py-20">
      <div className="shell grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
        <div>
          <p className="eyebrow">{FAQ_SECTION.eyebrow}</p>
          <h2 id="home-faq-title" className="h-section mt-3">
            {FAQ_HEADING}
          </h2>
          <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-ink-soft">
            {FAQ_SECTION.more}
            <a href={`#${QUESTIONS.contact.id}`} className="link-arrow min-h-11">
              {FAQ_SECTION.moreLink}
              <ArrowLeft className="size-4 -rotate-90" />
            </a>
          </p>
        </div>

        <div>
          {FAQ.map((item) => (
            <details key={item.question} className="faq-item">
              <summary>
                <h3>{item.question}</h3>
                <span className="faq-mark" aria-hidden="true" />
              </summary>
              <p className="pe-12 pb-5 leading-8 text-ink-soft">
                <Answer item={item} />
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
