import { links as footerLinks } from "../../../data/footer.json";
/**
 * Homepage copy. Everything here is taken verbatim from the live homepage,
 * except the three question headings in QUESTIONS and the short direct answers
 * written for them (marked "answer" below), which restate facts already on
 * the page. Prices and FAQ live in pricing.ts and faq.ts.
 */
import { page } from "./contact";
import { PHOTOS, type Photo } from "./images";
import { RATE_PER_METER, RATE_RANGE_TEXT } from "./pricing";
import { toFa } from "../lib/format";

export const BRAND = { name: "دنج نو", tagline: "از ۱۳۸۷ • تهران و کرج" } as const;

export const NAV = [
  { label: "صفحه اصلی", href: "#top", current: true },
  { label: "خدمات ما", href: page("services/"), current: false },
  { label: "مجله", href: page("magazine/"), current: false },
  { label: "نمونه کارها", href: page("portfolio/"), current: false },
  { label: "درباره ما", href: page("about/"), current: false },
] as const;

/** Section headings phrased the way customers ask. */
export const QUESTIONS = {
  options: { id: "pricing", text: "برای مشاوره و سفارش کابینت چه گزینه‌هایی دارم؟" },
  estimate: { id: "estimator", text: "متراژ و هزینهٔ کابینت را چطور برآورد کنم؟" },
  contact: { id: "contact", text: "برای مشاوره چطور با دنج نو تماس بگیرم؟" },
} as const;

export const HERO = {
  eyebrow: "تأسیس ۱۳۸۷ • کارگاه اختصاصی کن تهران",
  titleLines: ["طراحی و اجرای تخصصی", "کابینت، کمد و معماری داخلی"],
  body: "کابینت دنج نو؛ از برداشت دقیق ابعاد و طراحی سه‌بعدی تا تولید در کارگاه اختصاصی کن و نصب مهندسی‌شده در تهران و کرج؛ همراه با پیش‌فاکتور شفاف و ضمانت یک‌ساله ریل، لولا، پایه و نوار PVC.",
  primaryCta: { label: "درخواست مشاوره و بازدید", href: "#contact" },
  secondaryCta: { label: "مشاهده نمونه کارها", href: page("portfolio/") },
  questionsLabel: "پاسخ سه پرسش پرتکرار، در همین صفحه",
  main: {
    photo: PHOTOS.heroMehrshahr,
    alt: "آشپزخانه تمام‌چوب پروژه مهرشهر با جزیره و نور گرم",
    caption: "آشپزخانه تمام‌چوب — مهرشهر",
    tag: "کابینت نئوکلاسیک",
  },
  tiles: [
    { photo: PHOTOS.tileModernKitchen, alt: "آشپزخانه مدرن با جزیره و کابینت‌های طوسی", caption: "آشپزخانه مدرن" },
    { photo: PHOTOS.tileWardrobe, alt: "کمد دیواری و قفسه", caption: "کمد دیواری و قفسه" },
    { photo: PHOTOS.iranGallery, alt: "قفسه‌بندی و آرک دکوراتیو شعبه ایران گالری اطلس مال", caption: "دکوراسیون تجاری" },
  ],
} as const;

/** Payment schedule — drives both the wording and the proportional bar. */
export const PAYMENT_STAGES = [
  { percent: 60, label: "قرارداد" },
  { percent: 30, label: "نصب" },
  { percent: 10, label: "تحویل" },
] as const;

export const TRUST = {
  label: "تجربه، ساخت، پرداخت و ضمانت",
  items: [
    { icon: "award", over: "از ۱۳۸۷", title: "تجربه مستمر اجرا", text: "۱۸ سال تجربه کارگاهی و پروژه‌های مسکونی و تجاری." },
    { icon: "workshop", over: "کارگاه کن", title: "ساخت اختصاصی", text: "تولید کامل در کارگاه مجهز دنج نو بدون واسطه." },
    { icon: "invoice", over: "شفافیت مالی", title: null, text: "پیش‌فاکتور دقیق و پرداخت مرحله‌ای." },
    { icon: "shield", over: "۱ سال ضمانت", title: "قطعات مشخص‌شده", text: "پوشش ریل، لولا، پایه و نوار لبهٔ PVC." },
  ],
} as const;

export const SERVICES = {
  eyebrow: "حوزه‌های تخصصی دنج نو",
  heading: "چه فضاهایی را طراحی و اجرا می‌کنیم؟",
  body: "از یک آشپزخانه مسکونی تا بازسازی کامل ویلا و اجرای صفر تا صد فضاهای تجاری و درمانی در تهران و کرج.",
  allLink: { label: "مشاهده کامل خدمات طراحی و اجرا", href: page("services/") },
  itemCta: "مشاهده جزئیات خدمت",
  items: [
    {
      over: "مدرن • نئوکلاسیک • کلاسیک",
      title: "کابینت آشپزخانه",
      text: "طراحی ارگونومیک، جزیره، متریال درجه‌یک و یراق‌آلات استاندارد با لبه‌چسبان ۸ ایستگاه.",
      href: page("services/#kitchen"),
      image: "images/neoclassic-kitchen-details.webp",
    },
    {
      over: "نظم‌دهی و بهینه‌سازی فضا",
      title: "کمد دیواری و کلوزت روم",
      text: "ساخت کمدهای ریلی و لولایی، کلوزت روم، تخت تاشو و شلف‌های نورپردازی‌شده متناسب با پلان.",
      href: page("services/#wardrobe-closet"),
      image: "images/execution-details.webp",
    },
    {
      over: "فروشگاه • کلینیک • دفتر کار",
      title: "دکوراسیون تجاری و اداری",
      text: "اجرای صفر تا صد ویترین، کانتر، لابی چوبی و پارتیشن و آرک دکوراتیو برای برندها و کلینیک‌ها.",
      href: page("services/#tv-wall-arch"),
      image: "images/iran-gallery-amt-display.webp",
    },
    {
      over: "مدیریت یکپارچه اجرا",
      title: "بازسازی کامل و ویلایی",
      text: "بازسازی اصولی واحدهای مسکونی و خانه‌های ویلایی از گچ‌کاری و نورپردازی تا نجاری نهایی.",
      href: page("services/#renovation"),
      image: "images/pasdaran-open-after.webp",
    },
  ],
} as const;

export type Category = "residential" | "commercial" | "renovation";
export type Filter = "all" | Category;

export type Shot = { photo: Photo; alt: string; caption: string; stage: "before" | "after" };
export type FeaturedProject = {
  id: string;
  category: Category;
  over: string;
  title: string;
  text: string;
  href: string;
  shape: "portrait" | "landscape";
  shots: Shot[];
};
export type ProjectCard = {
  id: string;
  category: Category;
  photo: Photo;
  alt: string;
  over: string;
  title: string;
  text: string;
  href: string;
};

export const PORTFOLIO = {
  eyebrow: "گزیده پروژه‌های واقعی دنج نو",
  heading: "نمونه کارهای اجراشده در تهران، کرج و کیش",
  filterLabel: "فیلتر نمونه‌کارها",
  filters: [
    { value: "all", label: "همه پروژه‌ها" },
    { value: "residential", label: "مسکونی و آشپزخانه" },
    { value: "commercial", label: "تجاری و کلینیک" },
    { value: "renovation", label: "بازسازی و ویلا" },
  ] as { value: Filter; label: string }[],
  detailCta: "مشاهده جزئیات پروژه",
  before: "قبل",
  after: "بعد",
  archive: { label: "مشاهده آرشیو کامل ۱۲ پروژه و ویدیوها", href: page("portfolio/") },
};

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    id: "fereshteh",
    category: "renovation",
    over: "بازسازی ویژه • خیابان فرشته تهران",
    title: "بازسازی آشپزخانه خیابان فرشته — قبل و بعد از اجرا",
    text: "تغییر کامل از کابینت‌های کرم و دیوارپوش سنگی قدیمی به ترکیب مدرن مشکی مات، سفید شیکر و چوب طبیعی همراه با باکس یکپارچه یخچال و فر.",
    href: page("portfolio/#fereshteh"),
    shape: "portrait",
    shots: [
      { photo: PHOTOS.fereshtehBefore1, alt: "آشپزخانه خیابان فرشته پیش از بازسازی", caption: "دیوارپوش سنگی قدیمی", stage: "before" },
      { photo: PHOTOS.fereshtehAfter1, alt: "آشپزخانه خیابان فرشته پس از بازسازی با تم مشکی", caption: "تم مشکی مات، سفید و چوب", stage: "after" },
      { photo: PHOTOS.fereshtehBefore2, alt: "ستون یخچال و فر قدیمی خیابان فرشته پیش از بازسازی", caption: "ستون یخچال و فر قدیمی", stage: "before" },
      { photo: PHOTOS.fereshtehAfter2, alt: "ستون یخچال و فر مشکی مات خیابان فرشته پس از بازسازی", caption: "باکس یکپارچه مشکی مات", stage: "after" },
    ],
  },
  {
    id: "pasdaran",
    category: "renovation",
    over: "بازسازی • پاسداران تهران",
    title: "بازسازی پروژه پاسداران — قبل و بعد از اجرا",
    text: "تحول کامل آشپزخانه و نشیمن از بافت قدیمی و تیره به فضایی روشن با کابینت‌های قدی کرم، نورپردازی خطی، بین‌کابینتی سنگی و سینک زیر پنجره.",
    href: page("portfolio/#pasdaran"),
    shape: "landscape",
    shots: [
      { photo: PHOTOS.pasdaranBefore1, alt: "وضعیت پیش از بازسازی پروژه پاسداران", caption: "وضعیت پیش از بازسازی", stage: "before" },
      { photo: PHOTOS.pasdaranAfter1, alt: "وضعیت پس از بازسازی و اجرا — کمد دیواری و قفسه‌بندی پروژه پاسداران", caption: "وضعیت پس از اجرا", stage: "after" },
      { photo: PHOTOS.pasdaranBefore2, alt: "پیش از بازسازی اپن و دهانه قدیمی پروژه پاسداران", caption: "اپن و دهانه قدیمی", stage: "before" },
      { photo: PHOTOS.pasdaranAfter2, alt: "پس از بازسازی — تبدیل دهانه و اپن قدیمی به آشپزخانه با قاب چوبی پروژه پاسداران", caption: "آشپزخانه با قاب چوبی", stage: "after" },
    ],
  },
];

export const PROJECT_CARDS: ProjectCard[] = [
  {
    id: "azizi",
    category: "residential",
    photo: PHOTOS.cardAzizi,
    alt: "کابینت نئوکلاسیک آشپزخانه پروژه آقای عزیزی در یوسف‌آباد تهران",
    over: "مسکونی • یوسف‌آباد تهران",
    title: "پروژه آقای عزیزی",
    text: "اجرای کامل کابینت نئوکلاسیک آشپزخانه با طراحی دقیق و جزئیات قاب‌بندی تمیز.",
    href: page("portfolio/#azizi"),
  },
  {
    id: "taha-clinic",
    category: "commercial",
    photo: PHOTOS.taha,
    alt: "اجرای صفر تا صد کلینیک طاها",
    over: "درمانی و تجاری • صفر تا صد",
    title: "کلینیک طاها",
    text: "پارتیشن‌بندی شیشه‌ای، کابینت و میزهای تخصصی، دیوار چوبی لابی و تحویل کامل کلینیک.",
    href: page("portfolio/#taha-clinic"),
  },
  {
    id: "iran-gallery",
    category: "commercial",
    photo: PHOTOS.iranGallery,
    alt: "قفسه‌بندی و آرک دکوراتیو شعبه ایران گالری اطلس مال",
    over: "تجاری • اطلس مال نیاوران",
    title: "شعبه ایران گالری",
    text: "قفسه‌های نورپردازی‌شده، آرک آبی دکوراتیو، آرک‌های حصیری و کانترهای چوبی فروشگاهی.",
    href: page("portfolio/#iran-gallery"),
  },
  {
    id: "damavand",
    category: "renovation",
    photo: PHOTOS.damavand,
    alt: "بازسازی کامل ساختمان مسکونی و ویلایی",
    over: "بازسازی • دماوند",
    title: "بازسازی خانه سنتی دماوند",
    text: "بازسازی کامل فضاهای داخلی با حفظ اصالت طاق‌های آجری، نورپردازی و نجاری اختصاصی.",
    href: page("portfolio/#damavand"),
  },
  {
    id: "rad",
    category: "residential",
    photo: PHOTOS.foldingBed,
    alt: "اجرای تخت تاشو و کمد دیواری پروژه آقای راد",
    over: "مسکونی • شهرک غرب",
    title: "تخت تاشو و کمد — پروژه آقای راد",
    text: "طراحی و اجرای سیستم تخت تاشو دو نفره همراه با کمدها و جک‌های استاندارد.",
    href: page("portfolio/#rad"),
  },
  {
    id: "mehrshahr",
    category: "residential",
    photo: PHOTOS.mehrshahr,
    alt: "آشپزخانه کلاسیک تمام‌چوب در مهرشهر کرج با جزیره و ستون‌های منبت‌کاری‌شده",
    over: "مسکونی • مهرشهر کرج",
    title: "آشپزخانه کلاسیک تمام‌چوب — مهرشهر",
    text: "کابینت تمام‌چوب کرم پتینه‌شده، ستون‌های منبت‌کاری، قوس چوبی ورودی و جزیره سنگ طبیعی.",
    href: page("portfolio/#mehrshahr"),
  },
];

export const WORKSHOP = {
  eyebrow: "کارگاه اختصاصی کن تهران",
  heading: "توجه به جزئیات و حضور مستقیم بنیان‌گذاران در اجرا",
  body: "تولید قطعات در کارگاه اختصاصی دنج نو در کن تهران با دستگاه برش دقیق و لبه‌چسبان ۸ ایستگاه انجام می‌شود. از نظارت مستقیم بنیان‌گذاران تا برش دقیق روی شیب لوله‌ها و درزهای ظریف، هیچ جزئیاتی به شانس واگذار نمی‌شود.",
  points: [
    { icon: "eye", title: "کنترل کیفیت مستقیم", text: "نظارت بنیان‌گذاران در سراسر فرآیند قرارداد تا روز تحویل." },
    { icon: "target", title: "لبه‌چسبان ۸ ایستگاه", text: "برش و پرداخت صنعتی با کمترین درز و خطا." },
  ],
} as const;

export const TESTIMONIALS = {
  eyebrow: "صدای مشتریان",
  heading: "اعتمادی که با تجربه ساخته می‌شود",
  items: [
    {
      quote:
        "«همیشه نگران شلوغی و بهم‌ریختگی بازسازی بودم، اما تیم دنج نو خیلی تمیز و منظم کار کرد. آشپزخانه جدید واقعاً قلب خانه‌مان شده و هر روز با انرژی بیشتری واردش می‌شوم.»",
      name: "سارا محمدی",
      role: "خانه‌دار، تهران",
    },
    {
      quote:
        "«به‌عنوان طراح داخلی، پیدا کردن تیم اجرایی که به جزئیات اهمیت بدهد سخت است. دنج نو دقیقاً همان چیزی را که طراحی کرده بودم اجرا کرد و همین موضوع باعث شد با خیال راحت همکاری را ادامه بدهم.»",
      name: "مهسا رضایی",
      role: "طراح داخلی، کرج",
    },
    {
      quote:
        "«از مشاوره اول تا نصب آخرین کابینت همه‌چیز شفاف بود. پیش‌فاکتور دقیق دادند و دقیقاً همان را تحویل گرفتیم. این حس اعتماد برایم خیلی ارزشمند بود.»",
      name: "الهام کریمی",
      role: "صاحب خانه، تهران",
    },
  ],
} as const;

export type ProjectTypeValue = "kitchen" | "wardrobe" | "renovation" | "commercial" | "architect";

export type Plan = {
  id: string;
  /** Sent with the enquiry, as on the live site (data-plan). */
  plan: string;
  featured: boolean;
  tag: string;
  title: string;
  price: { amount: string; unit?: string; note?: string };
  features: string[];
  cta: string;
  /** Pre-selects «نوع پروژه» in the contact form. */
  projectType?: ProjectTypeValue;
};

export const OPTIONS = {
  eyebrow: "مسیر همکاری و تعرفه",
  // answer
  answer: `سه مسیر دارید: مشاورهٔ اولیهٔ رایگان (حضوری یا آنلاین)، طراحی و اجرای کامل با برآورد اولیهٔ ${RATE_RANGE_TEXT} به‌ازای هر متر طول، و همکاری حرفه‌ای با شرایط ویژه برای طراحان داخلی و معماران.`,
  body: "هر پروژه منحصربه‌فرد است؛ اما همیشه از همان ابتدا می‌دانید چه چیزی دریافت می‌کنید و هزینه‌ها چگونه محاسبه می‌شود.",
  estimatorLink: "برآورد بر اساس متراژ من",
};

export const PLANS: Plan[] = [
  {
    id: "plan-consult",
    plan: "مشاوره رایگان",
    featured: false,
    tag: "مشاوره و شروع",
    title: "مشاوره اولیه و راهنمایی تخصصی",
    price: { amount: "رایگان" },
    features: [
      "مشاوره تخصصی حضوری یا آنلاین",
      "بررسی نیازها، سبک و بودجه شما",
      "راهنمایی انتخاب متریال و رنگ",
      "برآورد اولیه هزینه پروژه",
    ],
    cta: "شروع درخواست",
  },
  {
    id: "plan-full",
    plan: "طراحی و اجرا",
    featured: true,
    tag: "محبوب‌ترین انتخاب",
    title: "طراحی و اجرای کامل",
    price: {
      amount: `${toFa(RATE_PER_METER.min)} تا ${toFa(RATE_PER_METER.max)}`,
      unit: "میلیون تومان",
      note: "برآورد اولیه به‌ازای هر متر طول؛ جزئیات اجرا با استعلام",
    },
    features: [
      "طراحی سه‌بعدی اختصاصی متناسب با فضا",
      "متریال درجه‌یک (هایگلاس، ممبران، پلی‌اورتان)",
      "ساخت سفارشی در کارگاه کن و نصب حرفه‌ای",
      "پیش‌فاکتور شفاف و زمان‌بندی مشخص",
      "ضمانت کتبی کیفیت و پشتیبانی پس از تحویل",
    ],
    cta: "درخواست پیش‌فاکتور",
    projectType: "kitchen",
  },
  {
    id: "architects",
    plan: "همکاری طراحان",
    featured: false,
    tag: "همکاری حرفه‌ای (B2B)",
    title: "شرایط ویژه طراحان داخلی و معماران",
    price: { amount: "شرایط ویژه" },
    features: [
      "قیمت‌گذاری همکاری (Trade Pricing)",
      "اجرای دقیق و وفادار به نقشه‌های طراحی",
      "مدیر پروژه اختصاصی و گزارش‌دهی مرحله‌ای",
      "اولویت‌بندی زمان‌بندی و پشتیبانی چندپروژه‌ای",
    ],
    cta: "ارسال پلان و همکاری",
    projectType: "architect",
  },
];

export const ESTIMATOR = {
  eyebrow: "برآوردگر آنلاین متراژ و هزینه کابینت",
  // The live paragraph, split around its link.
  answerBeforeLink: `بازهٔ اولیهٔ دنج نو ${RATE_RANGE_TEXT} به‌ازای هر متر طول است. متراژ را وارد کنید؛ انتخاب متریال و یراق فقط برای پیام استعلام است. برای جزئیات، راهنمای `,
  guideLink: { label: "قیمت کابینت ۱۴۰۵", href: page("cabinet-price/") },
  answerAfterLink: " را بخوانید.",
  metersLabel: "۱. متراژ تقریبی (متر طول)",
  // From the price guide's own definition.
  metersHint: "متر طول، طول کابینت اجراشده را نشان می‌دهد و با مساحت کف آشپزخانه یکی نیست.",
  metersUnit: "متر طول",
  decrease: "یک متر کمتر",
  increase: "یک متر بیشتر",
  inquiryLegend: "برای پیام استعلام",
  inquiryNote: "این دو انتخاب فقط در پیام استعلام می‌آید و عدد برآورد را تغییر نمی‌دهد.",
  materialLabel: "۲. سبک و متریال",
  tierLabel: "۳. سطح یراق و صفحه رویه",
  resultLabel: "بازهٔ برآورد اولیه",
  unit: "میلیون تومان",
  disclaimer: "این عدد برآورد اولیه است، نه پیش‌فاکتور. نرخ متریال و شمول حمل و نصب پس از استعلام مشخص می‌شود.",
  cta: "ارسال این برآورد در واتساپ",
  ctaNote: "برآورد اولیه است. قیمت نهایی پس از بررسی عکس و ابعاد مشخص می‌شود.",
  // From the price guide: what to send for a more accurate quote.
  sendAlongLabel: "برای برآورد دقیق‌تر، همراه پیام بفرستید",
  sendAlong: ["چند عکس از آشپزخانه", "طول تقریبی دیوارها", "ارتفاع سقف", "محل سینک و اجاق", "وجود جزیره یا کمد قدی"],
} as const;

export const MAGAZINE = {
  eyebrow: "مجله تخصصی دنج نو",
  heading: "منتخب مجله تخصصی دنج نو",
  allLink: { label: "مشاهده همه مقالات مجله", href: page("magazine/") },
  itemCta: "مطالعه راهنما",
  items: [
    {
      over: "طراحی و سبک زندگی • ۸ دقیقه",
      title: "راهنمای آشپزخانه مدرن ایرانی",
      text: "تعادل میان خطوط مینیمال مدرن، بافت گرم چوب و نیازهای واقعی پخت‌وپز ایرانی.",
      href: page("magazine/modern-iranian-kitchen/"),
      image: "images/modern-kitchen-project.webp",
    },
    {
      over: "متریال و قیمت • ۶ دقیقه",
      title: "راهنمای انتخاب متریال و صفحه کابینت",
      text: "مقایسه مغزی MDF، یونیت ضدآب PVC، روکش‌ها، صفحه سنگ و یراق‌آلات استاندارد بلوم.",
      href: page("magazine/cabinet-materials-guide/"),
      image: "images/mehrshahr-stove-wall.webp",
    },
    {
      over: "قرارداد و اجرا • ۷ دقیقه",
      title: "۷ نکته طلایی پیش از بستن قرارداد کابینت",
      text: "چک‌لیست پیش‌فاکتور شفاف، نحوه محاسبه متراژ، پرداخت مرحله‌ای و ضمانت کتبی یک‌ساله.",
      href: page("magazine/cabinet-contract-tips/"),
      image: "images/workshop-production.webp",
    },
    {
      over: "اندازه‌گیری و برآورد • ۴ دقیقه",
      title: "چگونه کابینت آشپزخانه را متر کنیم؟ راهنمای اندازه‌گیری با پلان",
      text: "با پلان خطی و L‌شکل، طول کابینت زمینی و دیواری را جداگانه اندازه بگیرید و برگهٔ استعلام را آماده کنید.",
      href: page("magazine/cabinet-measurement-guide/"),
      image: "images/cabinet-measurement-cover.webp",
    },
  ],
} as const;

export const FAQ_SECTION = {
  eyebrow: "پرسش و پاسخ",
  more: "پرسش دیگری دارید؟",
  moreLink: "از ما بپرسید",
} as const;

export const PROJECT_TYPES: { value: ProjectTypeValue; label: string }[] = [
  { value: "kitchen", label: "کابینت آشپزخانه" },
  { value: "wardrobe", label: "کمد دیواری و کلوزت روم" },
  { value: "renovation", label: "بازسازی کامل مسکونی" },
  { value: "commercial", label: "پروژه تجاری، فروشگاهی یا کلینیک" },
  { value: "architect", label: "همکاری با معماران و سازندگان" },
];

export const REPLY_CHANNELS = [
  { value: "تلفن", label: "تماس تلفنی" },
  { value: "واتساپ", label: "واتساپ" },
  { value: "تلگرام", label: "تلگرام" },
  { value: "بله", label: "پیام‌رسان بله" },
  { value: "ایمیل", label: "ایمیل" },
] as const;

export const CONTACT = {
  eyebrow: "شروع گفت‌وگو با دنج نو",
  // answer — the sentence continues with the phone link in Contact.tsx
  answerLead: "سه راه دارید: تماس تلفنی با",
  answerRest: "، پیام در واتساپ، تلگرام یا بله، یا ثبت فرم درخواست مشاوره.",
  ways: {
    call: "تماس تلفنی مستقیم",
    messengers: "پیام‌رسان‌ها و ایمیل",
    form: "فرم درخواست مشاوره",
    formHint: "مشخصات پروژه را بنویسید؛ از همان روشی که انتخاب می‌کنید پاسخ می‌دهیم.",
    formLink: "رفتن به فرم",
  },
  channelLabels: { whatsapp: "واتساپ", telegram: "تلگرام", bale: "بله", email: "ایمیل" },
  addressTitle: "آدرس دفتر و کارگاه",
  map: "مسیریابی در نشان",
  form: {
    eyebrow: "فرم تماس با ما",
    heading: "ثبت درخواست مشاوره و استعلام پروژه",
    name: "نام و نام خانوادگی",
    namePlaceholder: "مثلاً: علی محمدی",
    phone: "شماره تماس",
    phonePlaceholder: "0912 000 0000",
    projectType: "نوع پروژه",
    channel: "روش ترجیحی پاسخگویی",
    message: "توضیحات پروژه (محدوده و متراژ تقریبی)",
    messagePlaceholder: "مثلاً: کابینت آشپزخانه ۱۲ متری در محدوده غرب تهران...",
    submit: "ارسال درخواست مشاوره",
    submitting: "در حال ارسال…",
    note: "پاسخگویی در ساعات کاری شنبه تا پنجشنبه",
    fallbackText:
      "اگر ارسال انجام نشد، همین اطلاعات را در واتساپ برای ما بفرستید. پیام شما از قبل پر می‌شود و فقط باید ارسال را بزنید.",
    fallbackCta: "ارسال در واتساپ",
    fallbackCall: "یا با شماره ۰۲۱۴۷۰۰۶۷۰۰ تماس بگیرید.",
    errors: {
      name: "نام و نام خانوادگی را وارد کنید.",
      phoneMissing: "شماره تماس را وارد کنید.",
      phoneInvalid: "شماره تماس کامل نیست؛ مثلاً 09120000000.",
    },
  },
} as const;

export const HEADER = {
  cta: "راه‌های ارتباط",
  consultTitle: "راه‌های ارتباط و مشاوره فوری",
  close: "بستن منو",
  call: "تماس تلفنی",
  whatsapp: "واتساپ",
  telegram: "تلگرام",
  bale: "پیام‌رسان بله",
  email: "ایمیل",
  menu: "منو",
  mainNav: "ناوبری اصلی",
  mobileNav: "منوی موبایل",
  skip: "پرش به محتوای اصلی",
} as const;

export const FOOTER = {
  about:
    "طراحی، ساخت و اجرای تخصصی کابینت آشپزخانه، کمد دیواری، کلوزت روم و بازسازی با کارگاه اختصاصی در کن و یراق‌آلات استاندارد بلوم.",
  social: {
    whatsapp: "واتساپ دنج نو",
    telegram: "تلگرام دنج نو",
    bale: "پیام‌رسان بله دنج نو",
    email: "ایمیل دنج نو",
  },
  columns: [
    {
      title: "خدمات تخصصی",
      links: [
        { label: "کابینت آشپزخانه", href: page(footerLinks.kitchen.slice(1)) },
        { label: "کمد دیواری و کلوزت روم", href: page(footerLinks.wardrobe.slice(1)) },
        { label: "تی‌وی وال، پارتیشن و آرک", href: page(footerLinks.commercial.slice(1)) },
        { label: "بازسازی و دکوراسیون یکپارچه", href: page(footerLinks.renovation.slice(1)) },
        { label: "همکاری با معماران (B2B)", href: page(footerLinks.architects.slice(1)) },
      ],
    },
    {
      title: "دسترسی سریع",
      links: [
        { label: "صفحه اصلی", href: "#top" },
        { label: "نمونه‌کارهای اجراشده", href: page(footerLinks.portfolio.slice(1)) },
        { label: "مجله تخصصی دنج نو", href: page(footerLinks.magazine.slice(1)) },
        { label: "درباره ما و کارگاه کن", href: page(footerLinks.about.slice(1)) },
        { label: "فرآیند پیش‌فاکتور و ضمانت", href: page(footerLinks.process.slice(1)) },
      ],
    },
  ],
  contactTitle: "ارتباط و مشاوره",
  cta: "راه‌های تماس",
  copyright: "© ۱۴۰۵ دنج نو | ۱۸ سال تجربه طراحی و اجرا با ضمانت یک‌ساله و پیش‌فاکتور شفاف",
  imageRights: { label: "حقوق تصاویر", href: page(footerLinks.rights.slice(1)) },
  region: "تهران و کرج",
  toTop: "بازگشت به بالا",
} as const;
