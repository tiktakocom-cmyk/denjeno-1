/**
 * Homepage FAQ — single source for the visible panels.
 *
 * These five questions and answers are identical, character for character, to
 * the FAQPage JSON-LD in index.html. If you edit one side, edit the other and
 * run `node scripts/check-home.mjs`; it fails on any difference.
 */
export type FaqLink = { text: string; href: string };
export type FaqItem = { question: string; answer: string; link?: FaqLink };

export const FAQ_HEADING = "سؤالات متداول پیش از سفارش کابینت";

export const FAQ: readonly FaqItem[] = [
  {
    question: "طراحی و اجرای کابینت چقدر زمان می‌برد؟",
    answer: "مدت اجرا به متراژ، متریال و آماده بودن محل نصب بستگی دارد. پس از بررسی پروژه، زمان‌بندی ساخت و نصب در پیش‌فاکتور مشخص می‌شود.",
  },
  {
    question: "ضمانت یک‌ساله شامل چه قطعاتی است؟",
    answer: "ضمانت مکتوب یک‌ساله شامل ریل، لولا، پایه و نوار لبهٔ PVC است. جزئیات پوشش را پیش از امضای قرارداد بررسی کنید.",
  },
  {
    question: "مشاوره و بازدید اولیه چطور انجام می‌شود؟",
    answer: "مشاورهٔ اولیه و بازدید از کارگاه کن رایگان است. برای هماهنگی بازدید و بررسی نقشه یا پیش‌فاکتور، فرم مشاوره را پر کنید.",
    // Rendered as a link inside the answer; the text itself is unchanged.
    link: { text: "فرم مشاوره", href: "#contact" },
  },
  {
    question: "پرداخت هزینهٔ پروژه چطور انجام می‌شود؟",
    answer: "۶۰٪ هنگام عقد قرارداد، ۳۰٪ هنگام ارسال کار و شروع نصب و ۱۰٪ پس از تحویل نهایی پرداخت می‌شود.",
  },
  {
    question: "دنج نو در چه مناطقی خدمات ارائه می‌دهد؟",
    answer: "خدمات طراحی، ساخت و نصب در تهران و کرج ارائه می‌شود.",
  },
];
