# نقشه اجرای لینک‌سازی داخلی (۱۹ صفحه) — دنجِ نو (`denjeno.com`)

> **وضعیت فعلی سایت:** این سند یک نقشه تاریخی برای ۱۹ صفحه و ۱۴ مقاله در زمان تهیه است. فهرست فعلی سایت ۲۳ آدرس canonical و ۱۶ مقاله مجله دارد؛ اعداد داخل سند برای حفظ سابقه تاریخی تغییر داده نشده‌اند.

- **تاریخ تهیه:** ۱۴۰۵/۰۹/۲۴ (2026-12-15)
- **شاخه مرجع:** `arena/8d198bf6-denjeno-1` (پس از مرج PR #23 — کامیت `d376a8e`)
- **دامنه:** تمام ۱۹ صفحه استاتیک HTML (۵ صفحه هسته‌ای + ۱۴ مقاله مجله)، فوتر سراسری، `sitemap.xml`، `assets/css/site.css` و `assets/js/site.js`
- **وضعیت:** مصوب برای اجرا (بدون نیاز به Build مجدد Tailwind)

---

## ۱. خلاصه اجرایی: ۷ یافته کلیدی از ممیزی مستقیم کد

1. **صفر بودن لینک متنی واقعی (`I-node = 0`) در کل سایت:** در هیچ‌یک از ۱۹ صفحه، حتی یک لینک داخلی درون `<p>`، `<li>` یا `<td>` وجود ندارد. تمام لینک‌های داخل `<main>` یا برادکرامب هستند یا دکمه CTA یا کارت‌های «ادامه مسیر انتخاب آگاهانه» (`C-node`).
2. **تله انباشت PageRank (۶۲٫۲۴٪ اعتبار در مثلث ۳ صفحه‌ای):** در گراف `<main>`، صفحه `/` فقط **۱** لینک خروجی به `/about/` دارد (`index.html:452`)، `/about/` فقط **۱** لینک به `/portfolio/` (`about/index.html:377`) و `/portfolio/` فقط **۱** لینک به `/#contact` (`portfolio/index.html:628`).
   - `/` (`۲۲٫۹۲٪`) → `/about/` (`۲۰٫۲۷٪`) → `/portfolio/` (`۱۹٫۰۵٪`) = **۶۲٫۲۴٪** کل PageRank داخلی.
   - صفحه پول‌ساز اصلی (**`/services/`**) فقط **۱٫۳۳٪** سهم دارد (**رتبه ۱۷ از ۱۹** — ۱۵ برابر ضعیف‌تر از `/about/`).
   - در گراف `<main>` (بدون هدر/فوتر)، **۱۶ صفحه از ۱۹ صفحه** از `/` غیرقابل دسترسی هستند.
3. **اعوجاج ساختاری فوتر سراسری (تکرارشده در هر ۱۹ صفحه):**
   - هر ۴ لینک ستون «خدمات تخصصی» (`index.html:697–700` و معادل آن در ۱۸ صفحه دیگر) بدون `#id` به یک URL یکسان (`services/`) می‌روند و خدمت پنجم (**همکاری با معماران B2B**) غایب است.
   - تنها یک مقاله (`magazine/cabinet-contract-tips/`) در فوتر هر ۱۹ صفحه هاردکد شده (`index.html:711`) و باعث شده در گراف کل سایت (`PR_full`) با **۱۲٫۱۷٪** بالاتر از `/services/`، `/`، `/portfolio/` و `/about/` (همگی **۱۱٫۵۱٪**) قرار گیرد.
4. **مقصد اشتباه دکمه آرشیو نمونه‌کارها در صفحه اصلی:** `index.html:452` با متن *«مشاهده آرشیو کامل پروژه‌ها و ویدیوها در صفحه درباره ما»* به `about/#story` می‌رود به‌جای `/portfolio/`.
5. **۳۵ لینک CTA با وعده ناهماهنگ (Expectation Mismatch):** در `services/index.html` (۲ مورد) و ۱۴ مقاله مجله (۳۳ مورد)، لینک‌هایی با متن *«برآوردگر آنلاین هزینه»* / *«محاسبه آنلاین قیمت کابینت»* / *«ورود به برآوردگر هزینه»* همگی به `/#contact` (فرم تماس معمولی، نه ماشین‌حساب) متصل‌اند.
6. **نبود `#id` بخش‌ها و کمبود تگ‌های فنی پشتیبان:**
   - ۵ کارت خدمت در `services/index.html` و ۱۲ پروژه در `portfolio/index.html` فاقد `id` برای پرش مستقیم (Deep-link) هستند.
   - هر ۱۹ صفحه فاقد `<link rel="canonical">` (`۰/۱۹`)، فاقد `og:url` (`۰/۱۹`) و فاقد `JSON-LD` (`۰/۱۹`) هستند.
   - دکمه «بازگشت به بالا» در فوتر به‌جای `#top` از `href="#"` با `onclick` استفاده می‌کند (`index.html:742`).
7. **ضعف پیوندهای دوطرفه و شلوغی لینک‌های تکراری در مجله:**
   - بین ۱۴ مقاله، از ۴۲ پیوند جهت‌دار فقط **۹ جفت دوطرفه** (`۲۷٫۳٪`) و **۲۴ جفت یک‌طرفه** است.
   - دو مقاله `colour-matching` و `round-tablecloth-shape` از **هیچ مقاله دیگری** لینک نمی‌گیرند (`In = 1` فقط از `/magazine/`).
   - در `/magazine/` هر کارت ۲ بار لینک شده (عنوان + لینک عمومی *«خواندن مقاله»* → ۱۷ لینک عمومی تکراری).
   - *(باگ جانبی)*: `portfolio/index.html:172` شمارنده اولیه را **«نمایش ۹ پروژه منتخب»** نشان می‌دهد در حالی که **۱۲** کارت `.portfolio-item` در صفحه وجود دارد.

---

## ۲. قوانین مصوب پنل ۵ متخصص بین‌المللی

1. **معمار جریان اعتبار و ریسک (TIPR / Zyppy / Google Link Best Practices):**
   - تمام لینک‌ها `<a href>` خالص HTML (بدون وابستگی به `onclick`/JS).
   - افزودن `#id` واقعی به ۵ خدمت و ۱۲ پروژه (برای UX و تمایز انکر کنار هم).
   - حذف تک‌مقاله از فوتر سراسری و افزودن `canonical` خودارجاع به هر ۱۹ صفحه.
2. **سئوی معنایی و شبکه محتوا (Koray / Semantic Content Network):**
   - اولویت با `I-node` (لینک درون جمله داخل متن اصلی) با پل بافتی واقعی (Contextual Bridge).
   - رعایت مرز موضوعی (Topical Border): مقاله حاشیه‌ای `round-tablecloth-shape` نباید به زور به کلاستر فنی هود/فن‌کوئل وصل شود.
   - تکرار دقیق یک آنکرتکست در `<main>` **حداکثر ۲ تا ۳ بار**.
3. **سئوی هوش مصنوعی و جست‌وجوی معنایی (GEO / AI Overviews / RAG):**
   - ارتقای نسبت پیوندهای دوطرفه مقالات از **۲۷٫۳٪** به **۷۵٫۰٪** برای پوشش بهتر Query Fan-Out.
   - قرار دادن دست‌کم **۱ تا ۲ `I-node` کلیدی در ۳۰٪ ابتدایی** هر مقاله (حدود خطوط ۱۸۵–۲۴۰).
   - حفظ HTML استاتیک برای خزنده‌های بدون JS (مانند PerplexityBot).
4. **قیف تجاری محلی تهران/کرج، CRO و UX راست‌به‌چپ:**
   - اصلاح تمام **۳۵ CTA** «برآوردگر آنلاین» به وعده صادقانه و تقسیم ۳ جایگاه (Hero / Sidebar / Bottom) بین `#contact`، `services/#...` و `portfolio/#...`.
   - اصلاح `index.html:452` به `portfolio/`.
   - حداکثر **۱ لینک** در هر جمله و **۰** لینک چسبیده پشت‌سرهم؛ حفظ `aria-hidden="true"` روی آیکون‌های Material Symbols.
5. **استراتژی کلاستر، آنکرتکست فارسی و پل به لینک‌سازی خارجی:**
   - انکرهای فارسی طبیعی **۳ تا ۸ کلمه** با نیم‌فاصله یکدست (*پلی‌اورتان*، *نمونه‌کارها*، *بین‌کابینتی*).
   - برای هر صفحه هدف: **۱ انکر دقیقِ طبیعی + ۳ تا ۷ واریانت توصیفی/جزئی** (۴ تا ۸ واریانت یکتا).
   - حذف لینک‌های عمومی تکراری *«خواندن مقاله»* در `/magazine/` و نگه داشتن یک لینک توصیفی تکی (`<h3><a>`) برای هر کارت.

---

## ۳. معماری کلاسترها و جدول شناسه‌های جدید (`#id`)

### ساختار ۱۹ صفحه
- **لایه ۱ — هسته ۵ صفحه‌ای:** `/`، `/services/`، `/portfolio/`، `/about/`، `/magazine/`
- **کلاستر A (طراحی و سبک آشپزخانه):** ★ `modern-iranian-kitchen` (پیلار، ۱٬۶۴۰ کلمه)، `small-kitchen-design` (۹۳۴ کلمه)
- **کلاستر B (متریال، رنگ و فینیش):** ★ `cabinet-materials-guide` (پیلار، ۶۲۱ کلمه)، `membrane-vs-highgloss-cabinet` (۸۱۶ کلمه)، `kitchen-colour-trends` (۹۷۵ کلمه)، `colour-matching` (۸۳۳ کلمه)
- **کلاستر C (ابعاد، ارگونومی و تجهیزات):** `kitchen-worktop-height` (۹۱۸ کلمه)، `wall-cabinet-height` (۷۵۶ کلمه)، `ducted-vs-recirculating-hood` (۷۴۴ کلمه)، `air-fryer-cabinetry` (۱٬۴۵۷ کلمه)
- **کلاستر D (کمد، کلوزت و تأسیسات):** ★ `closet-room-vs-wardrobe` (پیلار، ۶۸۳ کلمه)، `concealed-ac-joinery` (۹۰۸ کلمه)
- **کلاستر E (قرارداد و پیش‌فاکتور — پل BOFU):** ★ `cabinet-contract-tips` (پیلار، ۷۵۳ کلمه)
- **بخش بیرونی (مرز موضوعی کنترل‌شده):** `round-tablecloth-shape` (۸۸۴ کلمه)

### شناسه‌های جدید (همراه با کلاس `scroll-mt-24`)

| فایل | خط واقعی | شناسه `id` | عنوان بخش |
| :--- | :---: | :--- | :--- |
| `services/index.html` | L163 | `kitchen` | کابینت آشپزخانه |
| `services/index.html` | L190 | `wardrobe-closet` | کمد دیواری و کلوزت روم |
| `services/index.html` | L217 | `tv-wall-arch` | TV Wall، پارتیشن چوبی و قوس/آرک |
| `services/index.html` | L243 | `renovation` | بازسازی و دکوراسیون داخلی یکپارچه |
| `services/index.html` | L269 | `architects` | خدمات ویژه معماران و طراحان داخلی |
| `portfolio/index.html` | L178 | `fereshteh` | بازسازی آشپزخانه خیابان فرشته |
| `portfolio/index.html` | L239 | `iran-gallery` | شعبه ایران گالری — اطلس مال نیاوران |
| `portfolio/index.html` | L297 | `taha-clinic` | کلینیک زیبایی طاها |
| `portfolio/index.html` | L347 | `azizi` | پروژه آقای عزیزی |
| `portfolio/index.html` | L362 | `rad` | پروژه آقای راد (تخت تاشو و کمد) |
| `portfolio/index.html` | L380 | `karimi` | پروژه آقای کریمی |
| `portfolio/index.html` | L398 | `mehrshahr` | آشپزخانه کلاسیک تمام‌چوب — مهرشهر کرج |
| `portfolio/index.html` | L430 | `damavand` | بازسازی خانه سنتی دماوند |
| `portfolio/index.html` | L464 | `pasdaran` | بازسازی پروژه پاسداران |
| `portfolio/index.html` | L517 | `reza-sadeghi` | ویلای رضا صادقی |
| `portfolio/index.html` | L532 | `arch-5m` | نصب آرک در ارتفاع ۵ متر |
| `portfolio/index.html` | L547 | `joinery-details` | توجه به جزئیات و اتصالات |
| `portfolio/index.html` | L569 | `notable-projects` | برخی دیگر از پروژه‌های شاخص دنج نو |

*(شناسه‌های موجود `services`: `#services-list`، `#workshop-standard`، `#comparison` و `about`: `#story`، `#workshop`، `#process`، `#architects`، `#faq`، `#contact` حفظ می‌شوند و در صورت نبود `scroll-mt-24`، به آن‌ها اضافه می‌شود.)*

---

## ۴. استاندارد فنی و کلاس‌های CSS (موجود در `assets/css/site.css`)

- **لینک متنی روی پس‌زمینه روشن:**
  ```html
  <a href="../../services/#kitchen" class="text-light-primary font-semibold underline underline-offset-4 hover:text-light-primary-container transition-colors">آنکرتکست فارسی</a>
  ```
- **لینک متنی روی پس‌زمینه تیره (`bg-light-primary`):**
  ```html
  <a href="services/#architects" class="font-semibold underline underline-offset-4 hover:text-light-secondary-container transition-colors">آنکرتکست فارسی</a>
  ```
- **کلاس‌های ناموجود در `site.css` (ممنوع):** `font-medium`، `decoration-*`، `underline-offset-2`، `hover:text-light-secondary`، `scroll-mt-20`، `scroll-mt-28`.
- **مسیرهای نسبی:** `./` در ریشه، `../` در صفحات سطح اول، `../../` در `magazine/*/` همراه با `/` پایانی.

---

## ۵. پلن اجرای خط‌به‌خط همه ۱۹ صفحه

### الف) تغییرات سراسری (هر ۱۹ صفحه)
1. **فوتر — ستون «خدمات تخصصی»** (معادل `index.html:697–701` با مسیر نسبی هر سطح):
   - `services/#kitchen` → `کابینت آشپزخانه`
   - `services/#wardrobe-closet` → `کمد دیواری و کلوزت روم`
   - `services/#tv-wall-arch` → `تی‌وی وال، پارتیشن و آرک`
   - `services/#renovation` → `بازسازی و دکوراسیون یکپارچه`
   - `services/#architects` → `همکاری با معماران (B2B)` *(ردیف پنجم جدید)*
2. **فوتر — ستون «دسترسی سریع»** (معادل `index.html:711`):
   - **حذف** `magazine/cabinet-contract-tips/` از فوتر سراسری (اختیاری برای تقارن ۵ ردیف: جایگزینی با `about/#process` → `فرآیند پیش‌فاکتور و ضمانت`).
3. **فوتر — «بازگشت به بالا»** (معادل `index.html:742`): تغییر `href="#"` به `href="#top"`.
4. **تگ `<head>`:** افزودن `<link rel="canonical" href="https://www.denjeno.com/<path>/">` و `og:url` هم‌مقدار مطابق `sitemap.xml`.

---

### ب) ۵ صفحه هسته‌ای (Tier 1)

#### ۱. `index.html` (`/`)
| خط / بخش | نوع | اقدام | مقصد | آنکرتکست |
| :--- | :---: | :--- | :--- | :--- |
| L196–205 | C-node | دکمه کنار عنوان خدمات | `services/` | مشاهده کامل خدمات طراحی و اجرا |
| L213 | C-node | لینک کارت ۱ | `services/#kitchen` | کابینت آشپزخانه |
| L224 | C-node | لینک کارت ۲ | `services/#wardrobe-closet` | کمد دیواری و کلوزت روم |
| L235 / L237 | C-node | لینک کارت ۳ (و اشاره پارتیشن/آرک) | `services/#renovation` (و `services/#tv-wall-arch`) | دکوراسیون تجاری و اداری / پارتیشن و آرک دکوراتیو |
| L246 | C-node | لینک کارت ۴ | `services/#renovation` | بازسازی کامل و ویلایی |
| L287–410 | C-node | لینک عنوان هر ۹ کارت پروژه | `portfolio/#fereshteh`، `#azizi`، `#taha-clinic`، `#iran-gallery`، `#damavand`، `#reza-sadeghi`، `#rad`، `#mehrshahr`، `#pasdaran` | عنوان دقیق هر پروژه |
| **L452** | **اصلاح** | تغییر `about/#story` | `portfolio/` | مشاهده آرشیو کامل ۱۲ پروژه و ویدیوها |
| L472 | I-node | لینک در `#workshop` | `about/#workshop` | کارگاه اختصاصی دنج نو در کن تهران |
| L480 | I-node | لینک در کارت کنترل کیفیت | `about/#process` | فرآیند قرارداد تا روز تحویل |
| L504 | I-node | لینک در `#architects` | `portfolio/#arch-5m` | نصب سازه در ارتفاع ۵ متر |
| L506 | C-node | دکمه دوم کنار «ارسال طرح» | `services/#architects` | جزئیات همکاری با معماران و دفاتر طراحی |
| **بین L522 و L523** | **بخش جدید** | ردیف ۴کارته «منتخب مجله تخصصی دنج نو» + دکمه `magazine/` | `modern-iranian-kitchen/`، `cabinet-materials-guide/`، `cabinet-contract-tips/`، `closet-room-vs-wardrobe/` | ۱) راهنمای آشپزخانه مدرن ایرانی · ۲) راهنمای انتخاب متریال و صفحه کابینت · ۳) ۷ نکته طلایی پیش از بستن قرارداد کابینت · ۴) انتخاب بین کمد دیواری تمام‌قد و کلوزت روم |

#### ۲. `services/index.html` (`/services/`)
| خط / بخش | نوع | اقدام | مقصد | آنکرتکست |
| :--- | :---: | :--- | :--- | :--- |
| L132 و L482 | **اصلاح CTA** | حذف «برآوردگر آنلاین هزینه» | `../#contact` | درخواست مشاوره و استعلام هزینه |
| L163–185 (`#kitchen`) | I-node | ۳ لینک زیر توضیحات | `../magazine/cabinet-materials-guide/`، `../magazine/modern-iranian-kitchen/`، `../portfolio/#mehrshahr` | راهنمای جامع انتخاب متریال کابینت · اصول طراحی آشپزخانه مدرن و گرم · پروژه آشپزخانه کلاسیک تمام‌چوب مهرشهر |
| L190–210 (`#wardrobe-closet`) | I-node | ۳ لینک زیر توضیحات | `../magazine/closet-room-vs-wardrobe/`، `../magazine/concealed-ac-joinery/`، `../portfolio/#rad` | مقایسه کمد دیواری و کلوزت روم · پنهان‌سازی اسپلیت و فن‌کوئل در دکور چوبی · نمونه‌کار تخت تاشو و کمد پروژه آقای راد |
| L217–240 (`#tv-wall-arch`) | I-node | لینک روی اجرای آرک | `../portfolio/#arch-5m` | نصب آرک دکوراتیو در ارتفاع ۵ متر |
| L243–262 (`#renovation`) | I-node | ۲ لینک به نمونه‌کار | `../portfolio/#pasdaran`، `../portfolio/#iran-gallery` | بازسازی پروژه پاسداران · شعبه ایران گالری اطلس مال |
| L269–290 (`#architects`) | C-node | لینک روی پس‌زمینه تیره | `../about/#architects` | روند همکاری اجرایی با دفاتر معماری |
| L303 (`#workshop-standard`) | I-node | لینک روی کارگاه کن | `../about/#workshop` | آشنایی با کارگاه اختصاصی کن تهران |
| L364–405 (`#comparison`) | I-node | ۲ لینک در جدول سبک‌ها | `../magazine/membrane-vs-highgloss-cabinet/`، `../magazine/colour-matching/` | مقایسه کابینت ممبران و هایگلاس · ساخت رنگ سفارشی کابینت پلی‌اورتان |
| L414 و L438 | I-node | ۲ لینک در کارت پرداخت و ضمانت | `../magazine/cabinet-contract-tips/`، `../about/#process` | شرایط استاندارد قرارداد کابینت · فرآیند پیش‌فاکتور و ضمانت یک‌ساله |

#### ۳. `portfolio/index.html` (`/portfolio/`)
| خط / بخش | نوع | اقدام | مقصد | آنکرتکست |
| :--- | :---: | :--- | :--- | :--- |
| L172 | **اصلاح باگ** | «نمایش ۹ پروژه منتخب» → «نمایش ۱۲ پروژه منتخب» | — | — |
| L188 (`#fereshteh`) | I-node | ۲ لینک | `../services/#kitchen`، `../magazine/modern-iranian-kitchen/` | طراحی و اجرای کابینت آشپزخانه · اصول طراحی آشپزخانه مدرن ایرانی |
| L249 (`#iran-gallery`) | I-node | ۱ لینک | `../services/#renovation` | دکوراسیون داخلی تجاری و فروشگاهی |
| L307 (`#taha-clinic`) | I-node | ۱ لینک | `../services/#renovation` | بازسازی و تجهیز کلینیک و فضای درمانی |
| L370 (`#rad`) | I-node | ۲ لینک | `../services/#wardrobe-closet`، `../magazine/closet-room-vs-wardrobe/` | اجرای کمد دیواری و تخت تاشو · راهنمای کمد دیواری و کلوزت روم |
| L405 (`#mehrshahr`) | I-node | ۱ لینک | `../magazine/cabinet-materials-guide/` | معیارهای انتخاب متریال و چوب کابینت |
| L437 (`#damavand`) / L471 (`#pasdaran`) | I-node | ۱ لینک | `../services/#renovation` | بازسازی یکپارچه مسکونی و ویلایی |
| L537 (`#arch-5m`) | I-node | ۲ لینک | `../services/#architects`، `../about/#architects` | خدمات ویژه اجرای طرح‌های معماران · همکاری اجرایی با دفاتر معماری |
| L555 (`#joinery-details`) | I-node | ۱ لینک | `../about/#workshop` | تجهیزات کارگاه و کنترل کیفیت دنج نو |
| L627–633 | C-node | ۲ دکمه کنار مشاوره | `../services/`، `../magazine/` | مشاهده خدمات طراحی و اجرا · مطالعه مقالات تخصصی مجله دنج نو |

#### ۴. `about/index.html` (`/about/`)
| خط / بخش | نوع | اقدام | مقصد | آنکرتکست |
| :--- | :---: | :--- | :--- | :--- |
| L216–217 (`#story`) | I-node | لینک پروژه‌ها در داستان | `../portfolio/#iran-gallery`، `../portfolio/#reza-sadeghi`، `../portfolio/#notable-projects` | پروژه ایران گالری · ویلای رضا صادقی · پروژه هشت‌واحدی و سایر پروژه‌های شاخص |
| L217 | I-node | لینک خدمات | `../services/` | خدمات تخصصی طراحی و اجرای دنج نو |
| L377 | حفظ | دکمه فعلی | `../portfolio/` | مشاهده آرشیو کامل نمونه‌کارها |
| L492–494 (`#workshop`) | I-node | ۲ لینک | `../services/#workshop-standard`، `../magazine/cabinet-materials-guide/` | استاندارد ۵ معیار انتخاب متریال · راهنمای انتخاب متریال، مغزی و یراق بلوم |
| L568–570 (`#process`) | I-node | ۱ لینک | `../magazine/cabinet-contract-tips/` | ۷ نکته پیش‌فاکتور و قرارداد شفاف کابینت |
| L620 (`#architects`) | I-node | لینک روی پس‌زمینه تیره | `../services/#architects` | خدمات ویژه B2B معماران و طراحان داخلی |
| L647–650 | I-node | ۱ لینک | `../portfolio/#arch-5m` | پروژه نصب آرک در ارتفاع ۵ متر |
| پیش از `#faq` (L679) یا زیر `#process` | C-node | لینک کوتاه به مجله | `../magazine/` | راهنماهای تخصصی مجله دنج نو |

#### ۵. `magazine/index.html` (`/magazine/`)
- افزودن دکمه `../services/` (*«مشاهده خدمات کابینت، کمد و بازسازی»*) کنار L663/L668 و یک لینک متنی ظریف در L267.
- تبدیل ۱۷ تگ `<a href="...">خواندن مقاله</a>` (L201، L224، L245 و L317 تا L630) به `<span>` (یا برچسب با `aria-hidden="true"`) تا هر کارت فقط **۱ لینک توصیفی (`<h3><a>`)** داشته باشد.

---

### ج) ۱۴ مقاله مجله (Tier 2 — مجموعاً ۷۵ `I-node` جدید + اصلاح ۳۳ CTA)

> **قاعده اصلاح CTAهای ۳گانه:** (۱) Hero → *«استعلام قیمت و مشاوره»* (یا در مقالات بدون سایدبار، لینک به `services/#comparison`)؛ (۲) Sidebar → **`../../services/#<مرتبط>`**؛ (۳) پایین صفحه → `../../#contact` با متن صادقانه *«درخواست مشاوره و پیش‌فاکتور رایگان»*.

#### ۶. `magazine/modern-iranian-kitchen/` ★ (۸ `I-node`)
- **CTA:** سایدبار L608 → `../../services/#kitchen` (*طراحی و اجرای کابینت مدرن و نئوکلاسیک*) | L162 و L547 → `../../#contact` (*درخواست مشاوره طراحی آشپزخانه مدرن*).
- **I-nodes:**
  1. `L229` *(۳۰٪ اول)* → `../../magazine/cabinet-materials-guide/` (*راهنمای انتخاب متریال کابینت*)
  2. `L274` → `../../magazine/kitchen-colour-trends/` (*پالت‌های رنگ گرم کرم، سبز و چوب ۱۴۰۵*)
  3. `L280` → `../../portfolio/#fereshteh` (*بازسازی آشپزخانه مدرن فرشته*)
  4. `L347` → `../../magazine/small-kitchen-design/` (*چیدمان اصولی آشپزخانه‌های کم‌متراژ*)
  5. `L395` → `../../magazine/ducted-vs-recirculating-hood/` (*انتخاب هود دودکش‌دار برای پخت‌وپز ایرانی*)
  6. `L405` → `../../magazine/air-fryer-cabinetry/` (*طراحی جایگاه سماور، چای‌ساز و هواپز*)
  7. `L436` → `../../services/#tv-wall-arch` (*اجرای آرک و قوس‌های نرم چوبی*)
  8. `L437` *(پل بیرونی)* → `../../magazine/round-tablecloth-shape/` (*انتخاب فرم رومیزی برای میز ناهارخوری*)
- **کارت‌های مرتبط (L627):** `[cabinet-materials-guide, kitchen-colour-trends, small-kitchen-design]` *(تعویض ۲ کارت)*

#### ۷. `magazine/small-kitchen-design/` (۶ `I-node`)
- **CTA:** سایدبار L380 → `../../services/#kitchen` (*خدمات طراحی کابینت برای آشپزخانه‌های کوچک*) | L139 و L356 → `../../#contact` (*درخواست مشاوره چیدمان آشپزخانه کوچک*).
- **I-nodes:**
  1. `L194` *(۳۰٪ اول)* → `../../magazine/kitchen-colour-trends/` (*پالت‌های رنگ روشن و قانون ۶۰-۳۰-۱۰*)
  2. `L218` *(۳۰٪ اول)* → `../../magazine/membrane-vs-highgloss-cabinet/` (*مزایای هایگلاس روشن در برابر ممبران*)
  3. `L228` *(۳۰٪ اول)* → `../../magazine/wall-cabinet-height/` (*استفاده از ارتفاع کابینت دیواری تا سقف*)
  4. `L274` → `../../magazine/modern-iranian-kitchen/` (*نورپردازی زیرکابینتی در آشپزخانه مدرن*)
  5. `L282` → `../../magazine/ducted-vs-recirculating-hood/` (*جایگزینی هود شومینه‌ای با هود مخفی*)
  6. `L292` → `../../magazine/kitchen-worktop-height/` (*ارتفاع استاندارد صفحه کار و کابینت زمینی*)
- **کارت‌های مرتبط (L388):** `[modern-iranian-kitchen, kitchen-worktop-height, membrane-vs-highgloss-cabinet]` *(تعویض ۱ کارت)*

#### ۸. `magazine/cabinet-materials-guide/` ★ (۷ `I-node`)
- **CTA:** Hero L135 → `../../services/#comparison` (*خدمات اجرای کابینت و مقایسه سبک‌ها*) | L303 → `../../#contact` (*استعلام هزینه بر اساس متریال دلخواه*).
- **I-nodes:**
  1. `L188` *(۳۰٪ اول)* → `../../magazine/kitchen-colour-trends/` (*جدیدترین پالت‌های رنگ کابینت ۱۴۰۵ و ۱۴۰۶*)
  2. `L188` *(انتهای پاراگراف، جدا از لینک اول)* → `../../magazine/cabinet-contract-tips/` (*ذکر دقیق برند ورق و ضمانت کتبی در قرارداد*)
  3. `L211` → `../../magazine/membrane-vs-highgloss-cabinet/` (*مقایسه فنی هایگلاس و ممبران*)
  4. `L216` → `../../magazine/colour-matching/` (*ساخت رنگ سفارشی پلی‌اورتان با کد رال*)
  5. `L221` → `../../magazine/modern-iranian-kitchen/` (*ترکیب روکش چوب در آشپزخانه مدرن ایرانی*)
  6. `L232` → `../../about/#workshop` (*دستگاه لبه‌چسبان ۸ ایستگاه در کارگاه کن*)
  7. `L258` → `../../magazine/kitchen-worktop-height/` (*تأثیر ضخامت سنگ صفحه روی ارتفاع کابینت*)
- **کارت‌های مرتبط (L329):** `[membrane-vs-highgloss-cabinet, colour-matching, cabinet-contract-tips]` *(تعویض ۱ کارت)*

#### ۹. `magazine/membrane-vs-highgloss-cabinet/` (۵ `I-node`)
- **CTA:** Hero L135 → `../../services/#comparison` (*مقایسه سبک‌های کابینت در صفحه خدمات*) | L302 → `../../#contact` (*درخواست مشاوره و استعلام قیمت کابینت*).
- **I-nodes:**
  1. `L190` *(۳۰٪ اول)* → `../../magazine/cabinet-materials-guide/` (*بررسی مغزی MDF، چسب و متریال کابینت*)
  2. `L234` *(۳۰٪ اول)* → `../../magazine/air-fryer-cabinetry/` (*جلوگیری از آسیب حرارت هواپز به روکش ممبران*)
  3. `L247` → `../../magazine/small-kitchen-design/` (*انتخاب هایگلاس روشن برای آشپزخانه کوچک*)
  4. `L254` → `../../magazine/colour-matching/` (*رنگ پلی‌اورتان سفارشی به‌جای ممبران*)
  5. `L254` *(جمله آخر)* → `../../magazine/kitchen-colour-trends/` (*جایگزینی هایگلاس براق با پالت سوپرمات ۱۴۰۵*)
- **کارت‌های مرتبط (L329):** `[cabinet-materials-guide, kitchen-colour-trends, cabinet-contract-tips]` *(تعویض ۱ کارت)*

#### ۱۰. `magazine/kitchen-colour-trends/` (۵ `I-node`)
- **CTA:** سایدبار L370 → `../../services/#kitchen` (*خدمات اجرای کابینت مدرن و نئوکلاسیک*) | L139 و L348 → `../../#contact` (*درخواست مشاهده کالیته رنگ و مشاوره*).
- **I-nodes:**
  1. `L194` *(۳۰٪ اول)* → `../../magazine/colour-matching/` (*ساخت رنگ سفارشی پلی‌اورتان با کد رال*)
  2. `L218` *(۳۰٪ اول)* → `../../magazine/cabinet-materials-guide/` (*انتخاب سنگ صفحه و روکش چوب هماهنگ*)
  3. `L277` → `../../magazine/modern-iranian-kitchen/` (*ترکیب پالت گرم و نورپردازی در آشپزخانه مدرن ایرانی*)
  4. `L280` *(پل بیرونی)* → `../../magazine/round-tablecloth-shape/` (*ست کردن رنگ میز ناهارخوری و رومیزی با کابینت*)
  5. `L299` → `../../magazine/membrane-vs-highgloss-cabinet/` (*مقایسه سوپرمات ضدلک با هایگلاس براق*)
- **کارت‌های مرتبط (L378):** `[colour-matching, cabinet-materials-guide, modern-iranian-kitchen]` *(تعویض ۱ کارت)*

#### ۱۱. `magazine/colour-matching/` (۶ `I-node`)
- **CTA:** سایدبار L352 → `../../services/#comparison` (*جدول مقایسه کابینت پلی‌اورتان و سایر سبک‌ها*) | L139 و L330 → `../../#contact` (*درخواست سمپل رنگ و مشاوره*).
- **I-nodes:**
  1. `L194` *(۳۰٪ اول)* → `../../about/#workshop` (*پاشش رنگ صنعتی در کارگاه اختصاصی دنج نو*)
  2. `L245` → `../../magazine/cabinet-contract-tips/` (*ثبت شیشه رنگ ترمیمی با کد بچ در قرارداد*)
  3. `L262` → `../../magazine/cabinet-materials-guide/` (*مقایسه روکش چوب بلوط و MDF پلی‌اورتان*)
  4. `L262` *(جمله بعد)* → `../../magazine/membrane-vs-highgloss-cabinet/` (*تفاوت رنگ پلی‌اورتان با ممبران و هایگلاس*)
  5. `L265` → `../../portfolio/#mehrshahr` (*نمونه رنگ کرم پتینه‌شده در آشپزخانه مهرشهر*)
  6. `L275` → `../../magazine/kitchen-colour-trends/` (*پالت‌های رنگ گرم کابینت در ۱۴۰۵ و ۱۴۰۶*)
- **کارت‌های مرتبط (L360):** **بدون تغییر** — `[kitchen-colour-trends, cabinet-materials-guide, membrane-vs-highgloss-cabinet]`

#### ۱۲. `magazine/kitchen-worktop-height/` (۵ `I-node`)
- **CTA:** سایدبار L346 → `../../services/#kitchen` (*ساخت کابینت سفارشی متناسب با قد کاربر*) | L139 و L324 → `../../#contact` (*درخواست مشاوره و اندازه‌گیری لیزری*).
- **I-nodes:**
  1. `L194` *(۳۰٪ اول)* → `../../magazine/wall-cabinet-height/` (*ارتفاع استاندارد کابینت دیواری و بین‌کابینتی*)
  2. `L218` *(۳۰٪ اول)* → `../../magazine/small-kitchen-design/` (*چیدمان و ابعاد استاندارد آشپزخانه کوچک*)
  3. `L262` → `../../portfolio/#fereshteh` (*نمونه بازسازی آشپزخانه در فرشته تهران*)
  4. `L265` → `../../magazine/cabinet-materials-guide/` (*تفاوت ضخامت صفحه کوارتز و کورین*)
  5. `L275` → `../../magazine/air-fryer-cabinetry/` (*ارتفاع و فضای صفحه کار برای لوازم برقی*)
- **کارت‌های مرتبط (L354):** `[wall-cabinet-height, small-kitchen-design, cabinet-materials-guide]` *(تعویض ۱ کارت)*

#### ۱۳. `magazine/wall-cabinet-height/` (۵ `I-node`)
- **CTA:** سایدبار L334 → `../../services/#kitchen` (*طراحی و نصب استاندارد کابینت آشپزخانه*) | L139 و L312 → `../../#contact` (*درخواست مشاوره نقشه ارتفاعی کابینت*).
- **I-nodes:**
  1. `L194` *(۳۰٪ اول)* → `../../magazine/kitchen-worktop-height/` (*ارتفاع استاندارد کابینت زمینی و صفحه کار*)
  2. `L194` *(انتهای پاراگراف)* → `../../magazine/air-fryer-cabinetry/` (*جانمایی اسپرسوساز، مخلوط‌کن و هواپز روی کانتر*)
  3. `L240` → `../../magazine/ducted-vs-recirculating-hood/` (*فاصله ایمن هود از اجاق و باکس هود مخفی*)
  4. `L262` → `../../magazine/cabinet-contract-tips/` (*تفسیر قد کابینت دیواری در پیش‌فاکتور*)
  5. `L262` *(جمله بعد)* → `../../magazine/small-kitchen-design/` (*اجرای کابینت دیواری دوپله در آشپزخانه کوچک*)
- **کارت‌های مرتبط (L342):** `[kitchen-worktop-height, ducted-vs-recirculating-hood, air-fryer-cabinetry]` *(تعویض ۱ کارت)*

#### ۱۴. `magazine/ducted-vs-recirculating-hood/` (۶ `I-node`)
- **CTA:** سایدبار L326 → `../../services/#kitchen` (*خدمات طراحی و اجرای کابینت آشپزخانه*) | L139 و L304 → `../../#contact` (*درخواست مشاوره طراحی آشپزخانه*).
- **I-nodes:**
  1. `L194` *(۳۰٪ اول)* → `../../magazine/concealed-ac-joinery/` (*اصول تهویه و کانال‌کشی مخفی در دکور چوبی*)
  2. `L254` → `../../magazine/wall-cabinet-height/` (*ابعاد و ارتفاع باکس کابینت دیواری بالای گاز*)
  3. `L254` *(جمله بعد)* → `../../magazine/small-kitchen-design/` (*انتخاب هود مخفی در آشپزخانه‌های کوچک*)
  4. `L264` → `../../magazine/modern-iranian-kitchen/` (*جانمایی هود مخفی برای پخت‌وپز ایرانی*)
  5. `L264` *(جمله بعد)* → `../../magazine/membrane-vs-highgloss-cabinet/` (*محافظت از روکش درها در برابر بخار و حرارت*)
  6. `L264` *(یا بخش بخار محبوس)* → `../../magazine/air-fryer-cabinetry/` (*مدیریت بخار و گرمای هواپز و لوازم برقی*)
- **کارت‌های مرتبط (L334):** `[wall-cabinet-height, air-fryer-cabinetry, modern-iranian-kitchen]` *(تعویض ۱ کارت)*

#### ۱۵. `magazine/air-fryer-cabinetry/` (۵ `I-node`)
- **CTA:** سایدبار L421 → `../../services/#kitchen` (*خدمات طراحی و اجرای کابینت سفارشی*) | L139 و L396 → `../../#contact` (*درخواست مشاوره و پیش‌فاکتور*).
- **I-nodes:**
  1. `L221` *(۳۰٪ اول)* → `../../magazine/membrane-vs-highgloss-cabinet/` (*حساسیت روکش PVC در کابینت ممبران*)
  2. `L231` *(۳۰٪ اول)* → `../../magazine/cabinet-materials-guide/` (*انتخاب صفحه کار سنگ کوارتز یا پرسلان*)
  3. `L231` *(بخش بعد)* → `../../magazine/wall-cabinet-height/` (*فاصله استاندارد تا کابینت دیواری*)
  4. `L278` → `../../magazine/modern-iranian-kitchen/` (*طراحی ایستگاه سماور و لوازم برقی در آشپزخانه ایرانی*)
  5. `L307–L314` → `../../about/#workshop` (*ساخت باکس لوازم برقی در کارگاه دنج نو*)
- **کارت‌های مرتبط (L429):** `[ducted-vs-recirculating-hood, wall-cabinet-height, cabinet-contract-tips]` *(تعویض ۲ کارت)*

#### ۱۶. `magazine/closet-room-vs-wardrobe/` ★ (۴ `I-node`)
- **CTA:** Hero L135 → `../../#contact` (*درخواست مشاوره طراحی کمد و کلوزت*) | پایین L295 → `../../services/#wardrobe-closet` (*مشاهده خدمات کمد دیواری و کلوزت روم*).
- **I-nodes:**
  1. `L217` *(۳۰٪ اول)* → `../../portfolio/#rad` (*نمونه‌کار تخت تاشو و کمد پروژه آقای راد*)
  2. `L227` → `../../magazine/concealed-ac-joinery/` (*پنهان کردن فن‌کوئل در تاج کمد دیواری*)
  3. `L252` → `../../magazine/cabinet-materials-guide/` (*انتخاب ورق و ریل آرام‌بند استاندارد*)
  4. `L254` → `../../magazine/cabinet-contract-tips/` (*نحوه محاسبه متراژ کمدهای قدی در قرارداد*)
- **کارت‌های مرتبط (L320):** `[concealed-ac-joinery, cabinet-materials-guide, cabinet-contract-tips]` *(تعویض ۱ کارت)*

#### ۱۷. `magazine/concealed-ac-joinery/` (۴ `I-node`)
- **CTA:** Hero L139 و سایدبار L359 → `../../services/#wardrobe-closet` (*خدمات کمد دیواری و دکور چوبی*) | پایین L336 → `../../#contact` (*درخواست مشاوره هماهنگی تأسیسات و کمد*).
- **I-nodes:**
  1. `L194` *(۳۰٪ اول)* → `../../magazine/closet-room-vs-wardrobe/` (*ابعاد استاندارد کمد دیواری و کلوزت روم*)
  2. `L228` → `../../services/#architects` (*همکاری با معماران در دیتیل‌زنی تأسیسات*)
  3. `L284` → `../../about/#workshop` (*دیتیل‌زنی و عایق‌بندی در کارگاه دنج نو*)
  4. `L287` → `../../portfolio/#taha-clinic` (*نمونه هماهنگی تأسیسات در کلینیک طاها*)
- **کارت‌های مرتبط (L367):** `[closet-room-vs-wardrobe, ducted-vs-recirculating-hood, cabinet-contract-tips]` *(تعویض ۱ کارت)*

#### ۱۸. `magazine/cabinet-contract-tips/` ★ (۵ `I-node`)
- **CTA:** Hero L135 → `../../services/#comparison` (*شرایط پرداخت مرحله‌ای و ضمانت یک‌ساله*) | پایین L279 → `../../#contact` (*درخواست پیش‌فاکتور شفاف و رایگان*).
- **I-nodes:**
  1. `L189` *(۳۰٪ اول)* → `../../magazine/cabinet-materials-guide/` (*انتخاب برند ورق، یونیت ضدآب و یراق بلوم*)
  2. `L209` → `../../magazine/air-fryer-cabinetry/` (*جانمایی دقیق پریز و باکس لوازم برقی*)
  3. `L213` → `../../about/#process` (*فرآیند قرارداد و پشتیبانی پس از تحویل دنج نو*)
  4. `L227` → `../../magazine/kitchen-worktop-height/` (*ارتفاع استاندارد کابینت زمینی در محاسبه متراژ*)
  5. `L227` *(انتهای جمله)* → `../../magazine/wall-cabinet-height/` (*ارتفاع و عمق استاندارد کابینت دیواری*)
- **کارت‌های مرتبط (L303):** **بدون تغییر** — `[cabinet-materials-guide, membrane-vs-highgloss-cabinet, closet-room-vs-wardrobe]`

#### ۱۹. `magazine/round-tablecloth-shape/` *(بخش بیرونی)* (۴ `I-node`)
- **CTA:** Hero L139 و سایدبار L341 → حفظ `../../portfolio/` (یا L341 به `../../portfolio/#azizi`) | پایین L319 → `../../#contact` (*درخواست مشاوره هماهنگی کابینت و غذاخوری*).
- **I-nodes:**
  1. `L218` *(۳۰٪ اول)* → `../../magazine/modern-iranian-kitchen/` (*اصول طراحی آشپزخانه مدرن و فضای مهمان‌پذیر ایرانی*)
  2. `L231` → `../../services/#renovation` (*خدمات دکوراسیون داخلی یکپارچه*)
  3. `L270` → `../../magazine/kitchen-colour-trends/` (*هماهنگی رنگ میز و پارچه با پالت رنگ کابینت*)
  4. `L270` / `L311` → `../../magazine/colour-matching/` (*سفارش رنگ پلی‌اورتان هم‌خوان با پارچه یا سنگ*)
- **کارت‌های مرتبط (L349):** **بدون تغییر** — `[modern-iranian-kitchen, kitchen-colour-trends, small-kitchen-design]`

---

## ۶. نتایج شبیه‌سازی ریاضی گراف (قبل → بعد)

*(PageRank/CheiRank با `d = 0.85`، ۴۰۰ تکرار، یال‌های یکتا بدون خودلینک؛ ستون `TIPR*` مدل‌سازی‌شده با فرض ۶۰٪ بک‌لینک خارجی به `/`، ۲۰٪ بین ۴ صفحه اصلی دیگر و ۲۰٪ بین ۱۴ مقاله است.)*

| صفحه | `In` | `Out` | `PR_main` (قبل→بعد) | `CR_main` (بعد) | `PR_full` (قبل→بعد) | `TIPR*` (قبل→بعد) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `/services/` | ۲→۱۸ | ۲→۱۰ | ۱٫۳۳٪ → **۹٫۶۷٪** | ۵٫۵۳٪ | ۱۱٫۵۱٪ → **۹٫۱۳٪** | ۱۱٫۹۸٪ → **۹٫۲۵٪** |
| `/magazine/` | ۱۴→۱۷ | ۱۶→۱۷ | ۵٫۸۵٪ → **۹٫۲۱٪** | ۱۱٫۲۱٪ | ۱۲٫۸۶٪ → **۹٫۳۹٪** | ۱۳٫۳۸٪ → **۹٫۵۱٪** |
| `/` | ۱۷→۱۷ | ۱→۸ | ۲۲٫۹۲٪ → **۸٫۶۳٪** | ۴٫۱۳٪ | ۱۱٫۵۱٪ → **۸٫۸۹٪** | ۱۹٫۰۳٪ → **۱۶٫۴۶٪** |
| `/magazine/cabinet-materials-guide/` ★ | ۷→۱۳ | ۵→۱۰ | ۳٫۴۵٪ → **۸٫۳۰٪** | ۵٫۶۵٪ | ۳٫۹۱٪ → **۸٫۰۹٪** | ۳٫۰۰٪ → **۸٫۰۲٪** |
| `/magazine/cabinet-contract-tips/` ★ | ۸→۱۱ | ۵→۱۰ | ۳٫۹۱٪ → **۷٫۰۳٪** | ۵٫۷۳٪ | ۱۲٫۱۷٪ → **۶٫۶۵٪** | ۱۲٫۱۸٪ → **۶٫۵۷٪** |
| `/portfolio/` | ۴→۱۰ | ۱→۷ | ۱۹٫۰۵٪ → **۶٫۲۷٪** | ۳٫۵۹٪ | ۱۱٫۵۱٪ → **۸٫۷۷٪** | ۱۱٫۹۸٪ → **۸٫۸۸٪** |
| `/magazine/modern-iranian-kitchen/` ★ | ۶→۱۰ | ۵→۱۰ | ۲٫۹۸٪ → **۶٫۰۴٪** | ۶٫۶۷٪ | ۲٫۷۲٪ → **۵٫۷۲٪** | ۱٫۷۸٪ → **۵٫۶۴٪** |
| `/about/` | ۱→۸ | ۱→۵ | ۲۰٫۲۷٪ → **۵٫۶۰٪** | ۲٫۷۳٪ | ۱۱٫۵۱٪ → **۸٫۶۱٪** | ۱۱٫۹۸٪ → **۸٫۷۳٪** |
| `/magazine/membrane-vs-highgloss-cabinet/` | ۷→۹ | ۵→۹ | ۳٫۸۳٪ → **۵٫۰۹٪** | ۵٫۲۶٪ | ۳٫۹۴٪ → **۴٫۳۶٪** | ۲٫۹۸٪ → **۳٫۴۴٪** |
| `/magazine/closet-room-vs-wardrobe/` ★ | ۴→۶ | ۶→۷ | ۲٫۴۶٪ → **۴٫۶۶٪** | ۳٫۸۳٪ | ۳٫۱۱٪ → **۴٫۷۴٪** | ۲٫۴۱٪ → **۴٫۹۳٪** |
| `/magazine/colour-matching/` | ۱→۶ | ۵→۹ | ۱٫۱۰٪ → **۳٫۹۰٪** | ۴٫۳۵٪ | ۱٫۴۰٪ → **۳٫۳۷٪** | ۰٫۸۵٪ → **۲٫۶۰٪** |
| `/magazine/kitchen-colour-trends/` | ۳→۷ | ۵→۸ | ۱٫۴۴٪ → **۳٫۸۷٪** | ۵٫۱۸٪ | ۱٫۶۶٪ → **۳٫۳۶٪** | ۱٫۰۱٪ → **۲٫۵۱٪** |
| `/magazine/air-fryer-cabinetry/` | ۳→۷ | ۵→۱۰ | ۱٫۵۲٪ → **۳٫۸۰٪** | ۵٫۵۷٪ | ۱٫۷۱٪ → **۳٫۲۳٪** | ۱٫۰۳٪ → **۲٫۳۷٪** |
| `/magazine/small-kitchen-design/` | ۷→۷ | ۵→۹ | ۳٫۱۷٪ → **۳٫۴۴٪** | ۵٫۸۸٪ | ۲٫۷۱٪ → **۲٫۹۰٪** | ۱٫۷۲٪ → **۱٫۹۸٪** |
| `/magazine/kitchen-worktop-height/` | ۲→۵ | ۵→۸ | ۱٫۳۷٪ → **۳٫۲۱٪** | ۴٫۶۳٪ | ۱٫۵۶٪ → **۲٫۸۲٪** | ۰٫۹۴٪ → **۲٫۱۰٪** |
| `/magazine/wall-cabinet-height/` | ۳→۶ | ۵→۸ | ۱٫۵۶٪ → **۳٫۱۲٪** | ۵٫۲۸٪ | ۱٫۷۱٪ → **۲٫۶۹٪** | ۱٫۰۴٪ → **۱٫۸۵٪** |
| `/magazine/ducted-vs-recirculating-hood/` | ۲→۶ | ۵→۹ | ۱٫۳۷٪ → **۳٫۰۵٪** | ۵٫۹۲٪ | ۱٫۵۶٪ → **۲٫۶۶٪** | ۰٫۹۴٪ → **۱٫۸۱٪** |
| `/magazine/concealed-ac-joinery/` | ۲→۴ | ۶→۸ | ۱٫۳۳٪ → **۲٫۹۳٪** | ۴٫۲۴٪ | ۱٫۵۴٪ → **۲٫۶۵٪** | ۰٫۹۴٪ → **۲٫۰۴٪** |
| `/magazine/round-tablecloth-shape/` *(بیرونی)* | ۱→۳ | ۶→۸ | ۱٫۱۰٪ → **۲٫۱۷٪** | ۴٫۶۵٪ | ۱٫۴۰٪ → **۱٫۹۶٪** | ۰٫۸۵٪ → **۱٫۳۱٪** |

- **یال‌های یکتای `<main>` (با برادکرامب):** `۹۴` → `۱۷۰` (+۸۰٫۹٪)
- **جفت‌های دوطرفه مقالات:** `۹` (`۲۷٫۳٪`) → `۳۰` (`۷۵٫۰٪`) | یک‌طرفه: `۲۴` → `۱۰`
- **عمق کلیک در `<main>`:** `۱۶/۱۹` غیرقابل دسترس → `۱۹/۱۹` در حداکثر ۲ کلیک

---

## ۷. چک‌لیست اجرا (۴ فاز)

- [x] **فاز ۱ (زیرساخت و `S-node`ها):** افزودن ۱۸ شناسه `#id` + `scroll-mt-24` در `services/` و `portfolio/`، افزودن `canonical` + `og:url` به ۱۹ صفحه، اصلاح فوتر ۱۹ صفحه (۵ خدمت با `#id`، حذف تک‌مقاله، `#top`).
- [x] **فاز ۲ (۵ صفحه هسته‌ای):** `index.html` (شامل بخش ۴کارته مجله و اصلاح L452)، `services/`، `portfolio/` (شامل `۹ → ۱۲`)، `about/` و `magazine/` (حذف ۱۷ لینک تکراری «خواندن مقاله» و افزودن لینک به `/services/`).
- [x] **فاز ۳ (۱۴ مقاله مجله):** درج ۷۵ `I-node`، اصلاح ۳۳ CTA با وعده ناهماهنگ، تعویض کارت‌های مرتبط در ۱۱ مقاله.
- [x] **فاز ۴ (QA و سنجش):** اسکریپت پایتون (۰ لینک شکسته، ۰ `#fragment` نامعتبر، ۰ `src`/`poster` شکسته، ۰ کلاس CSS ناموجود، ۰ لینک چسبیده، تکرار دقیق آنکر ≤ ۳، تطابق `canonical` با `sitemap.xml`) + پایش روزهای ۳۰، ۶۰ و ۹۰ در GSC و GA4.

---

## ۸. منابع و مراجع

- Google Search Central — SEO Link Best Practices (Oct 2026): https://developers.google.com/search/docs/crawling-indexing/links-crawlable
- SEO Engico — Internal Linking SEO 2026: 4 Patterns, 300 Audits: https://seoengico.com/blog/internal-linking-patterns-300-sites-2026
- LinkStorm — 2.5 Million Internal Links Study (Nov 2025): https://linkstorm.io/resources/internal-links-study
- Digital Applied — Internal Linking Strategy 2026: https://www.digitalapplied.com/blog/internal-linking-strategy-2026-large-site-architecture-guide
- Verlua — Internal Linking Strategy (Oct 2026): https://www.verlua.com/blog/internal-linking-strategy-seo
- LoudScale — SEO Internal Linking Strategies (Ahrefs Mar 2026 / Zyppy): https://loudscale.com/blog/seo-internal-linking-strategies/
- TamRank — Why Internal Links Matter (Sep 2026): https://tamrank.com/blog/why-internal-links-important-seo/
- TamRank — Anchor Text for Internal Links (May 2026): https://tamrank.com/blog/anchor-text-internal-links/
- Unveil SEO — Internal Linking & AI Overviews (Nov 2026): https://unveilseo.com/blog/internal-linking
- Unveil SEO — Internal Linking Guide (Jun 2026): https://unveilseo.com/blog/internal-linking-guide
- Search Engine Journal — Mueller on First Link Priority & Obfuscation (Jul 2026): https://www.searchenginejournal.com/googles-mueller-on-first-link-priority-link-obfuscation/582316/
- NexKlicks — SEO Multiple Links to Same Page (May 2026): https://nexklicks.com/seo-multiple-links-to-same-page/
- Traficxo — First Link Priority in SEO (Jul 2026): https://www.traficxo.com/blog/what-is-first-link-priority-in-seo
- Lumar (DeepCrawl) — TIPR Model (Kevin Indig): https://www.deepcrawl.com/blog/webinars/webinar-recap-internal-link-building-kevin-indig/
- FrameworkSEO — Koray Tuğberk Gübür's Topical Map Framework (Nov 2026): https://frameworkseo.com/learn/semantic-seo/koray-topical-map-framework
- Sitechecker — Interview with Koray Tuğberk Gübür: https://sitechecker.pro/interview-koray-tugberk-gubur/
- Michael Patrick Cortez — Topical Authority Mapping (S/C/I-nodes, Apr 2026): https://michaelpatrickcortez.com/blog/topical-authority-mapping-claude-code/
