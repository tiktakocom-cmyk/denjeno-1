import { useState } from "react";
import { Contact } from "./components/Contact";
import { Estimator } from "./components/Estimator";
import { Faq } from "./components/Faq";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero, Trust } from "./components/Hero";
import { Portfolio } from "./components/Portfolio";
import { Pricing } from "./components/Pricing";
import { Magazine, Services } from "./components/Services";
import { Workshop } from "./components/Workshop";
import { PROJECT_TYPES, type ProjectTypeValue } from "./content/site";

export default function App() {
  // Shared so a plan chosen under "options" pre-selects «نوع پروژه» in the contact form.
  const [projectType, setProjectType] = useState<ProjectTypeValue>(PROJECT_TYPES[0].value);

  return (
    <>
      <Header />
      <main id="top" tabIndex={-1} className="outline-none">
        <Hero />
        <Trust />
        <Services />
        <Portfolio />
        <Workshop />
        <Pricing onPickProjectType={setProjectType} />
        <Estimator />
        <Magazine />
        <Faq />
        <Contact projectType={projectType} onProjectTypeChange={setProjectType} />
        <div className="preview-winter-note shell" dangerouslySetInnerHTML={{ __html: "<details class=\"home-winter-note max-w-3xl mx-auto mt-6 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-3\">\n          <summary class=\"cursor-pointer font-title text-title-md text-light-primary\">پیام زمستانی پدربزرگ دنج نو</summary>\n          <div class=\"mt-2 flex items-center gap-gutter-sm\">\n            <img src=\"images/winter-grandpa-transparent.webp\" alt=\"\" width=\"40\" height=\"60\" loading=\"lazy\" decoding=\"async\">\n            <div>\n              <p>زمستان از راه اومده و تا شب عید چیزی نمونده.<br>آشپزخونه‌تو با دنج نو، نو کن!</p>\n              <a class=\"inline-link\" href=\"#contact\">مشاوره رایگان</a>\n            </div>\n          </div>\n        </details>" }} />
      </main>
      <Footer />
    </>
  );
}
