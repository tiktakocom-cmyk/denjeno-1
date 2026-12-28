import cabinetPricing from "../../../data/cabinet-pricing.json";
import { toFa } from "../lib/format";
import { WHATSAPP_NUMBER } from "./contact";

/**
 * Pricing — single source for the price card, the estimator and its copy.
 * The same range also appears in index.html (LocalBusiness `priceRange`);
 * `node scripts/check-home.mjs` fails if the two drift apart.
 */

/** Indicative range in million Toman per linear metre of cabinetry. */
const { minimum, maximum, currency, unit, status } = cabinetPricing;
if (!Number.isSafeInteger(minimum) || !Number.isSafeInteger(maximum) ||
    minimum <= 0 || maximum < minimum || currency !== "million_toman" ||
    unit !== "linear_meter" || status !== "estimate_only") {
  throw new Error("Invalid cabinet price source");
}
export const RATE_PER_METER = { min: minimum, max: maximum } as const;

/** Estimator slider bounds, in linear metres. */
export const METERS = { min: 3, max: 20, initial: 8 } as const;

/** «۴۵ تا ۶۰ میلیون تومان» */
export const RATE_RANGE_TEXT = `${toFa(RATE_PER_METER.min)} تا ${toFa(RATE_PER_METER.max)} میلیون تومان`;

/**
 * Material and hardware choices describe the enquiry only. No itemised rates
 * are published, so they never change the estimate.
 */
export const MATERIALS = [
  { value: "supermat", label: "فوق‌مات / سوپرمات ضدلک (مدرن گرم)" },
  { value: "highgloss", label: "هایگلاس روشن با نوار PVC ضخیم" },
  { value: "membrane", label: "ممبران نئوکلاسیک (ابزار CNC وکیوم)" },
  { value: "polyurethane", label: "رنگ پلی‌اورتان مات (نئوکلاسیک لوکس)" },
] as const;

export const TIERS = [
  { value: "standard", label: "استاندارد (یراق آرام‌بند + صفحه HPL ضدآب)" },
  { value: "premium", label: "پیشنهاد دنج نو (یراق بلوم/فانتونی + صفحه کوارتز)" },
] as const;

export type MaterialValue = (typeof MATERIALS)[number]["value"];
export type TierValue = (typeof TIERS)[number]["value"];

export function clampMeters(value: number): number {
  if (!Number.isFinite(value)) return METERS.initial;
  return Math.min(METERS.max, Math.max(METERS.min, Math.round(value)));
}

/** Estimate in million Toman: metres × the per-metre range. Nothing else. */
export function estimate(meters: number): { low: number; high: number } {
  return { low: meters * RATE_PER_METER.min, high: meters * RATE_PER_METER.max };
}

/** WhatsApp deep link carrying the estimate — same message format as the live site. */
export function estimateWhatsAppUrl(meters: number, materialLabel: string, tierLabel: string): string {
  const { low, high } = estimate(meters);
  const message =
    "سلام، از برآوردگر سایت دنج نو پیام می‌دهم:\n" +
    `متریال: ${materialLabel}\n` +
    `متراژ تقریبی: ${meters} متر طول\n` +
    `سطح یراق و صفحه: ${tierLabel}\n` +
    `بازه برآورد اولیه: ${low} تا ${high} میلیون تومان`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
