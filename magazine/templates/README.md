# قالب پایه و پیش‌نمایش مجله

## انتخاب مرجع

هر ۱۹ مقالهٔ موجود بر اساس ساختار HTML بررسی شدند؛ معیار، پوشش مؤلفه‌های قابل استفادهٔ مجدد بود، نه طول متن. همه کارت نویسنده و فهرست مطالب دارند. گروه‌بندی زیر نتیجهٔ بررسی است:

| گروه | مقاله‌ها | نتیجه برای قالب |
|---|---|---|
| پوشش جامع اجزای مقاله | `cabinet-measurement-guide` | مرجع منتخب: بالای مقاله با کاور و نویسنده، فهرست، جدول واقعی، دو پلان، FAQ، «حرف اوستا» و مطالب مرتبط در یک صفحه |
| مقایسه و راهنمای مفصل | `membrane-vs-highgloss-cabinet`، `top-cabinet-makers-iran` | مدل مناسب برای جدول، FAQ و سرفصل‌های متعدد؛ بدون مجموعهٔ کامل اجزای مرجع منتخب |
| یادداشت با کاور | `pencil-behind-ear-cabinet-industry`، `osta-edar-and-voroojak` | قالب مناسب یادداشت تصویری؛ پخش‌کنندهٔ بومی از مقالهٔ اوستا، فقط به‌عنوان بلوک اختیاری |
| راهنماهای موضوعی | `air-fryer-cabinetry`، `cabinet-contract-tips`، `cabinet-materials-guide`، `closet-room-vs-wardrobe`، `colour-matching`، `concealed-ac-joinery`، `ducted-vs-recirculating-hood`، `kitchen-colour-trends`، `kitchen-worktop-height`، `modern-iranian-kitchen`، `round-tablecloth-shape`، `small-kitchen-design`، `wall-cabinet-height` | نمونه‌های مفید برای بدنه و قیاس؛ اجزای اضافهٔ مرجع منتخب را یکجا ندارند |

مقالهٔ ممبران/هایگلاس سابقهٔ مرجع ظاهری دارد؛ راهنمای اندازه‌گیری همان مسیر طراحی را با مجموعهٔ کامل‌تری از اجزا ادامه می‌دهد. این انتخاب مقاله‌های قبلی را بازطراحی نمی‌کند.

## استفاده

از `example.json` کپی بگیر و عنوان، معرفی، تصویر شاخص و بخش‌ها را جایگزین کن. ورودی HTML نمی‌گیرد. بلوک‌ها: `text`، `figure`، `table`، `tip`، `checklist`، `faq`، `video`، `article_link`، `verdict`، `quote`، `copyable` و `cta`. `related` اختیاری است. فایل‌های تصویر و ویدئو باید قبلاً در `images/` و `videos/` قرار گرفته و برای استفاده تأیید شده باشند. نویسنده با `author_id` از رجیستری `authors.json` انتخاب می‌شود؛ پیش‌فرض `hamed-bogheyri` است. فقط در صورت درخواست صریح کاربر، نویسندهٔ دیگری انتخاب می‌شود. فعلاً فقط پروفایل تأییدشدهٔ مهندس حامد بغیری در فهرست است؛ برای افزودن فرد دیگر، ابتدا پیوند هویت، تصویر و نقش او را تأیید کن.

```sh
python3 scripts/render-magazine-preview.py magazine/templates/example.json
```

خروجی `.arena/magazine-article-preview/index.html` است؛ آن را در محل خودش باز کن تا مسیرهای نسبی کار کنند. این خروجی `noindex` دارد، تاریخ و فرادادهٔ انتشار مقالهٔ مرجع را به ارث نمی‌برد، و نباید وارد PR شود. برای انتشار، پس از تأیید پیش‌نمایش، طبق مهارت انتشار، canonical، تاریخ، فراداده و نمایه‌های مجله را تکمیل کن. رندر پیش‌نمایش هیچ مقالهٔ موجودی را تغییر نمی‌دهد.

## قواعد و آزمون

- صفحه، سربرگ و بدنه از فایل‌های `.html.in` همین پوشه ساخته می‌شوند و به هیچ مقالهٔ منتشرشده‌ای برای رندر وابسته نیستند. فوتر از همان منبع و تابع مشترک سایت ساخته می‌شود.
- [قواعد طراحی](DESIGN.md) را در تغییر قالب رعایت کن. استیچ اختیاری و فقط برای طراحی بلوک تازه است.
- `node tests/magazine-preview.cjs` دو ورودی مستقل را در پنج عرض بررسی می‌کند و در ۳۹۰ و ۱۴۴۰ پیکسل تصویر می‌گیرد. مقالهٔ راهنمای اندازه‌گیری فقط مرجع مقایسهٔ هندسه در آزمون است، نه منبع تولید.

پیش از انتشار، تصمیم هیرو را در QC ثبت کن: انتخاب تصویر موجود پس از بررسی ارتباط، مجوز و تکرار، یا ساخت تصویر تازه با Google Nano Banana 3. هیروی موقت فقط برای پیش‌نمایش است.

## مقالهٔ مدیریت‌شده و انتشار (فاز ۲)

منبع مقالهٔ جدید `magazine/content/<slug>.json` است و اسکیمای آن در `article-schema.json` همین پوشه آمده است. `seo_title` از عنوان H1 جداست. `published_at` تاریخ تأییدشدهٔ انتشار و `modified_at` تاریخ ثبت‌شدهٔ تغییر است؛ تغییر محتوا اول `modified_at` را آگاهانه جلو می‌برد و بعد هش با فرمان زیر تازه می‌شود:

```sh
python3 scripts/render-magazine-preview.py magazine/content/<slug>.json --hash
python3 scripts/render-magazine-preview.py magazine/content/<slug>.json --name <slug>
python3 scripts/render-magazine-preview.py magazine/content/<slug>.json --publish --check
python3 scripts/render-magazine-preview.py magazine/content/<slug>.json --publish --write
```

پیش‌نمایش و نسخهٔ نهایی از یک رندرکننده و بدنهٔ یکسان ساخته می‌شوند و فقط در `noindex`، canonical و فرادادهٔ انتشار فرق دارند؛ `tests/magazine-render-parity.py` این را می‌سنجد. فرمان انتشار فقط فایل آمادهٔ بازبینی در شاخهٔ کاری می‌نویسد و commit، push یا استقرار انجام نمی‌دهد؛ اجرای دوم با همان ورودی بدون diff است. وضعیت‌های `draft` و `render-test` هرگز وارد صفحهٔ عمومی، آرشیو، RSS، sitemap یا llms نمی‌شوند. پس از انتشار مقاله، `python3 scripts/sync-magazine-inventory.py --write` فهرست‌ها را از همان منبع به‌روز می‌کند.
