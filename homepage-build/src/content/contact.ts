import { info, links } from "../../../data/footer.json";

/**
 * Contact facts — one place, used by the header, contact section, footer,
 * estimator and form. Values match the live site and its LocalBusiness schema.
 */
export const SITE_URL = "https://www.denjeno.com/";

/** Absolute URL of another page on the site, e.g. page("services/"). */
export const page = (path = ""): string => SITE_URL + path;

export const PHONE = {
  display: info.phone,
  href: links.phone,
  persian: "۰۲۱۴۷۰۰۶۷۰۰",
} as const;

export const WHATSAPP_NUMBER = links.whatsapp.slice(links.whatsapp.lastIndexOf("/") + 1);

export const CHANNELS = {
  whatsapp: links.whatsapp,
  telegram: links.telegram,
  bale: links.bale,
  email: links.email,
} as const;

export const EMAIL = info.email;

export const HOURS_SHORT = info.hours;
export const HOURS_SENTENCE = "شنبه تا پنجشنبه از ساعت ۱۰ صبح تا ۱۹ پاسخگوی شما هستیم.";

export const ADDRESS = {
  office: info.office,
  officeShort: info.officeShort,
  workshop: info.workshop,
  workshopShort: info.workshopShort,
} as const;

export const MAP_URL = links.map;

export const GOOGLE_RATING = "امتیاز دنج نو در گوگل: ۵ از ۵، بر پایهٔ ۳۶ رأی";

/** Same Apps Script endpoint the live contact form posts to. */
export const FORM_ENDPOINT =
  "https://script.google.com/macros/s/AKfycbwWtqX_GkVqWX54N0ZlLsA9GMdgHnOkyIpxr5FaNvJQKZ6zmMGMuGkRTFkcMYGqyKincA/exec";
