# Lighthouse: گزارش بهینه‌سازی و سنجش سایت دنج نو

**نتیجه: هدف ۱۰۰ در هر چهار شاخص محقق نشد.** در هر ۴۶ آزمون (۲۳ مسیر سایت‌مپ × ۲ دستگاه)، Accessibility، Best Practices و SEO برابر ۱۰۰ بودند. عملکرد موبایل **۶۱ تا ۹۶** و دسکتاپ **۹۵ تا ۹۹** بود.

## روش اندازه‌گیری

- نسخهٔ Lighthouse: `12.8.2`. مرورگر: `Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.6778.0 Safari/537.36`.
- روی فایل‌های استاتیک همین تغییر در `http://localhost:4179`، با `python3 -m http.server 4179`، نه PSI روی دامنهٔ زنده. حالت موبایل پیش‌فرض Lighthouse و دسکتاپ با `--preset=desktop`. به‌ترتیب و با مرور تازه اجرا شده‌اند. مقادیر یک بار اندازه‌گیری شده‌اند، نه میانهٔ چند اجرا.
- تله‌متری همچنان روی دامنهٔ تولید فعال است و بعد از `load` در زمان بیکاری مرورگر شروع می‌شود. محیط محلی/پیش‌نمایش به GTM و Clarity داده نمی‌فرستد. در نتیجه امتیاز Best Practices محلی، تأیید کنسول تولید و سرویس‌های ثالث نیست.
- آزمون پیمایش Lighthouse، INP واقعی کاربران را اندازه نمی‌گیرد. TBT، LCP و CLS این جدول دادهٔ آزمایشگاهی‌اند نه CrUX. Accessibility ۱۰۰ به معنی انطباق کامل WCAG نیست.
- در این ۴۶ گزارش، **46** بار آزمون کنسول Lighthouse پاس شد و **0** پاسخ شبکهٔ ۴۰۴ ثبت شد. این شمارش به منابع درخواست‌شده حین پیمایش محدود است.
- CSS سایت از پیش محلی و کامپایل‌شده بود. Tailwind Play CDN و Google Fonts CDN در HTML مخزن وجود نداشت. تصاویر محتوایی بدنه WebP هستند و نسخه‌های PNG/SVG نشان‌های تجاری بدون تبدیل حفظ شدند. برای ۱۷۰ تصویر فاقد ابعاد صریح، اطلاعات فایل اصلی استفاده شد؛ برای ۷۰ تصویر lazy، `decoding="async"` افزوده شد. شش تصویر شاخص preload گرفتند.
- فونت فارسی محلی WOFF2 و `swap` حفظ شد. فونت آیکون موجود از قبل subset بود؛ محورهای متغیر آن روی مقادیر بصری فعلی ثابت شدند (۶۱٬۴۸۰ → ۹٬۲۶۰ بایت)، با حفظ ۹۹ گلیف. فایل اصلی به‌عنوان منبع حفظ شده است.
- دستور ناشناختهٔ `Content-Signal` از robots.txt به کامنت منتقل شد؛ قواعد دسترسی خزنده‌ها و ارجاع سایت‌مپ ثابت ماند. دریافت‌کننده‌ای که پیش‌تر این دستور غیراستاندارد را می‌خواند، دیگر آن را به‌صورت directive دریافت نمی‌کند.

## امتیاز هر صفحه و دستگاه

| Route | Device | Performance | Accessibility | Best Practices | SEO | FCP | LCP | CLS | TBT |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| / | mobile | 76 | 100 | 100 | 100 | 3.6 s | 4.5 s | 0.003 | 0 ms |
| / | desktop | 99 | 100 | 100 | 100 | 0.8 s | 0.9 s | 0 | 0 ms |
| /services/ | mobile | 93 | 100 | 100 | 100 | 1.8 s | 3.1 s | 0.032 | 10 ms |
| /services/ | desktop | 98 | 100 | 100 | 100 | 0.8 s | 1.0 s | 0.029 | 0 ms |
| /portfolio/ | mobile | 84 | 100 | 100 | 100 | 2.3 s | 4.0 s | 0.065 | 20 ms |
| /portfolio/ | desktop | 98 | 100 | 100 | 100 | 0.8 s | 1.1 s | 0.012 | 0 ms |
| /magazine/ | mobile | 89 | 100 | 100 | 100 | 2.4 s | 3.4 s | 0.016 | 20 ms |
| /magazine/ | desktop | 98 | 100 | 100 | 100 | 0.8 s | 1.0 s | 0.002 | 0 ms |
| /about/ | mobile | 73 | 100 | 100 | 100 | 3.5 s | 5.1 s | 0 | 80 ms |
| /about/ | desktop | 98 | 100 | 100 | 100 | 0.7 s | 1.0 s | 0.007 | 0 ms |
| /magazine/closet-room-vs-wardrobe/ | mobile | 78 | 100 | 100 | 100 | 3.0 s | 4.5 s | 0.044 | 0 ms |
| /magazine/closet-room-vs-wardrobe/ | desktop | 98 | 100 | 100 | 100 | 0.7 s | 1.0 s | 0.01 | 0 ms |
| /magazine/membrane-vs-highgloss-cabinet/ | mobile | 71 | 100 | 100 | 100 | 2.7 s | 4.4 s | 0.207 | 10 ms |
| /magazine/membrane-vs-highgloss-cabinet/ | desktop | 98 | 100 | 100 | 100 | 0.7 s | 1.0 s | 0.029 | 0 ms |
| /magazine/modern-iranian-kitchen/ | mobile | 69 | 100 | 100 | 100 | 3.5 s | 6.5 s | 0.034 | 0 ms |
| /magazine/modern-iranian-kitchen/ | desktop | 96 | 100 | 100 | 100 | 0.8 s | 1.3 s | 0.01 | 0 ms |
| /magazine/small-kitchen-design/ | mobile | 64 | 100 | 100 | 100 | 3.3 s | 5.1 s | 0.211 | 0 ms |
| /magazine/small-kitchen-design/ | desktop | 98 | 100 | 100 | 100 | 0.7 s | 1.0 s | 0.033 | 0 ms |
| /magazine/cabinet-materials-guide/ | mobile | 78 | 100 | 100 | 100 | 2.4 s | 3.6 s | 0.204 | 0 ms |
| /magazine/cabinet-materials-guide/ | desktop | 99 | 100 | 100 | 100 | 0.7 s | 0.9 s | 0.009 | 0 ms |
| /magazine/cabinet-contract-tips/ | mobile | 63 | 100 | 100 | 100 | 3.3 s | 4.9 s | 0.231 | 20 ms |
| /magazine/cabinet-contract-tips/ | desktop | 95 | 100 | 100 | 100 | 0.8 s | 1.0 s | 0.114 | 0 ms |
| /magazine/air-fryer-cabinetry/ | mobile | 76 | 100 | 100 | 100 | 1.8 s | 6.5 s | 0.006 | 50 ms |
| /magazine/air-fryer-cabinetry/ | desktop | 97 | 100 | 100 | 100 | 0.7 s | 1.2 s | 0.008 | 0 ms |
| /magazine/round-tablecloth-shape/ | mobile | 73 | 100 | 100 | 100 | 3.3 s | 5.3 s | 0.055 | 0 ms |
| /magazine/round-tablecloth-shape/ | desktop | 98 | 100 | 100 | 100 | 0.7 s | 1.0 s | 0.051 | 0 ms |
| /magazine/kitchen-colour-trends/ | mobile | 63 | 100 | 100 | 100 | 3.3 s | 5.2 s | 0.215 | 0 ms |
| /magazine/kitchen-colour-trends/ | desktop | 98 | 100 | 100 | 100 | 0.7 s | 1.0 s | 0.036 | 0 ms |
| /magazine/concealed-ac-joinery/ | mobile | 84 | 100 | 100 | 100 | 1.7 s | 2.9 s | 0.213 | 0 ms |
| /magazine/concealed-ac-joinery/ | desktop | 99 | 100 | 100 | 100 | 0.7 s | 0.9 s | 0.009 | 0 ms |
| /magazine/kitchen-worktop-height/ | mobile | 61 | 100 | 100 | 100 | 3.3 s | 6.4 s | 0.208 | 0 ms |
| /magazine/kitchen-worktop-height/ | desktop | 97 | 100 | 100 | 100 | 0.8 s | 1.3 s | 0.011 | 0 ms |
| /magazine/colour-matching/ | mobile | 84 | 100 | 100 | 100 | 1.7 s | 2.9 s | 0.213 | 0 ms |
| /magazine/colour-matching/ | desktop | 98 | 100 | 100 | 100 | 0.7 s | 1.0 s | 0.01 | 0 ms |
| /magazine/wall-cabinet-height/ | mobile | 64 | 100 | 100 | 100 | 3.3 s | 5.1 s | 0.207 | 0 ms |
| /magazine/wall-cabinet-height/ | desktop | 98 | 100 | 100 | 100 | 0.8 s | 1.0 s | 0.011 | 0 ms |
| /magazine/ducted-vs-recirculating-hood/ | mobile | 71 | 100 | 100 | 100 | 3.0 s | 4.2 s | 0.206 | 0 ms |
| /magazine/ducted-vs-recirculating-hood/ | desktop | 98 | 100 | 100 | 100 | 0.7 s | 0.9 s | 0.026 | 0 ms |
| /image-licenses/ | mobile | 96 | 100 | 100 | 100 | 1.8 s | 2.6 s | 0.021 | 0 ms |
| /image-licenses/ | desktop | 99 | 100 | 100 | 100 | 0.6 s | 0.8 s | 0.017 | 0 ms |
| /magazine/top-cabinet-makers-iran/ | mobile | 71 | 100 | 100 | 100 | 3.6 s | 5.4 s | 0.057 | 30 ms |
| /magazine/top-cabinet-makers-iran/ | desktop | 97 | 100 | 100 | 100 | 0.8 s | 1.1 s | 0.013 | 0 ms |
| /magazine/pencil-behind-ear-cabinet-industry/ | mobile | 73 | 100 | 100 | 100 | 2.0 s | 3.9 s | 0.255 | 0 ms |
| /magazine/pencil-behind-ear-cabinet-industry/ | desktop | 98 | 100 | 100 | 100 | 0.7 s | 1.1 s | 0.009 | 0 ms |
| /cabinet-price/ | mobile | 79 | 100 | 100 | 100 | 2.9 s | 3.8 s | 0.129 | 0 ms |
| /cabinet-price/ | desktop | 99 | 100 | 100 | 100 | 0.6 s | 0.8 s | 0.007 | 0 ms |

## گلوگاه باقی‌مانده

- صفحهٔ اصلی در نمونهٔ اولیهٔ موبایل ۸۰ و در ماتریس نهایی ۷۶ شد (در آزمون میانی ۸۶). بنابراین بهبود پایدار عملکرد موبایل صفحهٔ اصلی اثبات نشده است. روی دسکتاپ نتیجهٔ اولیه ۹۸ و نهایی ۹۹ بود.
- CLS موبایل چند صفحه، از جمله قیمت کابینت و بعضی مقاله‌ها، هنوز از ۰٫۱۰ بیشتر است. گزارش‌ها تغییر چیدمان هنگام رسیدن فونت‌ها را نشان می‌دهند؛ صرف افزودن ابعاد تصویر آن را رفع نمی‌کند. آزمون رزرو آزمایشی تیتر، بهبود پایداری نشان نداد و در نسخهٔ نهایی اعمال نشد.
- بهبود بعدی: مقایسهٔ همسان روی نسخهٔ تولید با حداقل سه اجرا برای هر نمایه، سپس رفع CLS فونت در قالب مشترک مقاله و کاهش مسیر بحرانی CSS/فونت. افزایش تعداد preloadها بدون مقایسه، ممکن است با تصویر اصلی رقابت کند.

## اجرای دوباره

```bash
python3 -m http.server 4179
# در ترمینال دیگر، پس از نصب lighthouse@12.8.2 و تنظیم CHROME_PATH:
python3 scripts/audit-lighthouse.py --base http://localhost:4179 --output /tmp/denjeno-lh
```

`--route /` یا `--route /cabinet-price/` را برای آزمون محدود اضافه کنید. JSON هر آزمون و `matrix.md` در مسیر خروجی ذخیره می‌شود.

## فایل‌های تغییرکرده

- `404.html`
- `PERFORMANCE-AUDIT.md`
- `about/index.html`
- `assets/css/about-editorial.css`
- `assets/css/cabinet-price.css`
- `assets/css/site.css`
- `assets/fonts/material-symbols-outlined-static.woff2`
- `assets/js/analytics.js`
- `cabinet-price/index.html`
- `image-licenses/index.html`
- `index.html`
- `magazine/air-fryer-cabinetry/index.html`
- `magazine/cabinet-contract-tips/index.html`
- `magazine/cabinet-materials-guide/index.html`
- `magazine/closet-room-vs-wardrobe/index.html`
- `magazine/colour-matching/index.html`
- `magazine/concealed-ac-joinery/index.html`
- `magazine/ducted-vs-recirculating-hood/index.html`
- `magazine/index.html`
- `magazine/kitchen-colour-trends/index.html`
- `magazine/kitchen-worktop-height/index.html`
- `magazine/membrane-vs-highgloss-cabinet/index.html`
- `magazine/modern-iranian-kitchen/index.html`
- `magazine/pencil-behind-ear-cabinet-industry/index.html`
- `magazine/round-tablecloth-shape/index.html`
- `magazine/small-kitchen-design/index.html`
- `magazine/top-cabinet-makers-iran/index.html`
- `magazine/wall-cabinet-height/index.html`
- `portfolio/index.html`
- `robots.txt`
- `scripts/audit-lighthouse.py`
- `services/index.html`
