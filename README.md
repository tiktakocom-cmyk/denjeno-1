# دنجِ نو · DENJENO

وب‌سایت استاتیک فارسی و راست‌به‌چپ «دنجِ نو» — طراحی و اجرای کابینت آشپزخانه، کمد دیواری، کلوزت روم، دیوار تلویزیون و بازسازی خانه در تهران و کرج.

این نسخه بر پایه طرح اولیه ۱۹ صفحه‌ای Stitch (فایل `ZIP_DESIGN.zip` در گوگل درایو) ساخته شده است؛ فهرست فعلی سایت ۲۷ آدرس canonical دارد. استایل‌ها با **Tailwind CSS به‌صورت بیلد محلی** در `assets/css/site.css` قرار دارند (بدون CDN) و فونت‌ها (Vazirmatn، Estedad، JetBrains Mono و آیکن‌های Material Symbols) به‌صورت محلی در `assets/fonts/` میزبانی می‌شوند.

## صفحه‌ها

- `index.html` — صفحه اصلی
- `services/index.html` — خدمات ما
- `portfolio/index.html` — نمونه‌کارها
- `magazine/index.html` — مجله (با فیلتر موضوعی و جست‌وجو)
- `about/index.html` — درباره ما
- `cabinet-price/index.html` — قیمت کابینت و برآوردگر آنلاین
- `image-licenses/index.html` — حقوق استفاده از تصاویر
- مقالات مجله (۱۹ صفحه):
<!-- GENERATED:MAGAZINE-ARTICLES:START -->
  - `magazine/closet-room-vs-wardrobe/`
  - `magazine/membrane-vs-highgloss-cabinet/`
  - `magazine/modern-iranian-kitchen/`
  - `magazine/small-kitchen-design/`
  - `magazine/cabinet-materials-guide/`
  - `magazine/cabinet-contract-tips/`
  - `magazine/air-fryer-cabinetry/`
  - `magazine/round-tablecloth-shape/`
  - `magazine/kitchen-colour-trends/`
  - `magazine/concealed-ac-joinery/`
  - `magazine/kitchen-worktop-height/`
  - `magazine/colour-matching/`
  - `magazine/wall-cabinet-height/`
  - `magazine/ducted-vs-recirculating-hood/`
  - `magazine/top-cabinet-makers-iran/`
  - `magazine/pencil-behind-ear-cabinet-industry/`
  - `magazine/compare-cabinet-quotes/`
  - `magazine/osta-edar-and-voroojak/`
  - `magazine/cabinet-measurement-guide/`
  - `magazine/corner-kitchen-cabinet/`
<!-- GENERATED:MAGAZINE-ARTICLES:END -->
## ساختار پوشه‌ها

- `tailwind.config.js` — توکن‌های رنگی پالت سبز جنگلی و طلایی مات
- `assets/css/site.css` — استایل بیلدشده Tailwind (همگام با توکن‌های رنگی، فونت‌ها و استایل آیکن‌ها)
- `assets/js/site.js` — اسکریپت مشترک: منوی کشویی «مشاوره رایگان»، فیلتر نمونه‌کارها، فیلتر/جست‌وجوی مجله، فرم‌های تماس
- `assets/fonts/` — فونت‌های محلی woff2؛ Estedad با مجوز SIL OFL 1.1 برای تیترها
- `images/` — تصاویر محلی webp (لوگو، پروژه‌های واقعی کارگاه و پروژه‌ها)
- `image-licenses/` — سیاست حقوق تصاویر اختصاصی دنج نو و درخواست اجازهٔ استفاده
- `favicon-green.svg` — آیکن برداری سایت با نشان سبز جنگلی و نقطه طلایی روی زمینه عاجی
- `favicon-green.ico` (۱۶/۳۲/۴۸)، `favicon-32x32-green.png`، `apple-touch-icon-green.png`
- `robots.txt`، `sitemap.xml` (۲۷ آدرس)، `.nojekyll`

## اجرا

سایت استاتیک است؛ کافی است فایل‌ها را با هر وب‌سرور ساده سرو کنید:

```sh
npx serve .
# یا
python3 -m http.server 8080
```

## استقرار روی GitHub Pages

در مخزن GitHub، از مسیر **Settings → Pages** گزینه «Deploy from a branch» را انتخاب کنید، شاخه `main` و پوشه `/ (root)` را برگزینید. فایل `.nojekyll` از قبل اضافه شده است تا فایل‌ها بدون پردازش Jekyll منتشر شوند. تمام لینک‌های داخلی نسبی هستند تا سایت هم روی `https://www.denjeno.com/` و هم روی آدرس Pages (`https://tiktakocom-cmyk.github.io/denjeno-1/`) کار کند.

## تماس رسمی

- تلفن ثابت: `021-47006700`
- واتساپ: `09224011362`
- ایمیل: `denjno@gmail.com`
- تلگرام: `t.me/+989224011362`
- وب‌سایت: `https://www.denjeno.com/`
