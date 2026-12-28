/**
 * Contact facts — one place, used by the header, contact section, footer,
 * estimator and form. Values match the live site and its LocalBusiness schema.
 */
export const SITE_URL = "https://www.denjeno.com/";

/** Absolute URL of another page on the site, e.g. page("services/"). */
export const page = (path = ""): string => SITE_URL + path;

export const PHONE = {
  display: "021-47006700",
  href: "tel:+982147006700",
  persian: "۰۲۱۴۷۰۰۶۷۰۰",
} as const;

export const WHATSAPP_NUMBER = "989224011362";

export const CHANNELS = {
  whatsapp: `https://wa.me/${WHATSAPP_NUMBER}`,
  telegram: "https://t.me/+989224011362",
  bale: "https://beta.bale.ai/+989224011362",
  email: "mailto:denjno@gmail.com",
} as const;

export const EMAIL = "denjno@gmail.com";

export const HOURS_SHORT = "شنبه تا پنجشنبه • ۱۰:۰۰ تا ۱۹:۰۰";
export const HOURS_SENTENCE = "شنبه تا پنجشنبه از ساعت ۱۰ صبح تا ۱۹ پاسخگوی شما هستیم.";

export const ADDRESS = {
  office:
    "دفتر: تهران، منطقهٔ ۲۲، شهرک شهید خرازی، برج A12، سمت چپ برج، دفتر دنج نو (با هماهنگی قبلی)",
  officeShort: "دفتر: منطقهٔ ۲۲، شهرک شهید خرازی، برج A12، سمت چپ برج، دفتر دنج نو",
  workshop: "کارگاه: تهران، محدوده کن",
  workshopShort: "کارگاه اختصاصی: تهران، محدوده کن",
} as const;

export const MAP_URL = "https://nshn.ir/157bvSaENxFTc8";

export const GOOGLE_RATING = "امتیاز دنج نو در گوگل: ۵ از ۵، بر پایهٔ ۳۶ رأی";

/** Same Apps Script endpoint the live contact form posts to. */
export const FORM_ENDPOINT =
  "https://script.google.com/macros/s/AKfycbwWtqX_GkVqWX54N0ZlLsA9GMdgHnOkyIpxr5FaNvJQKZ6zmMGMuGkRTFkcMYGqyKincA/exec";
