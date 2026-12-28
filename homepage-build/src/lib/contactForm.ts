import { WHATSAPP_NUMBER } from "../content/contact";
import { toLatinDigits } from "./format";

/** Field values as they are sent: trimmed text, selects as their visible labels. */
export type ContactFields = {
  name: string;
  phone: string;
  projectType: string;
  preferredChannel: string;
  message: string;
};

export type FormStatus = { type: "pending" | "success" | "warning" | "error"; message: string };
export type Outcome = { status: FormStatus; fallback: boolean; reset: boolean };

export const MESSAGES = {
  pending: "در حال ارسال درخواست، لطفاً چند لحظه صبر کنید.",
  success: "درخواست شما با موفقیت ثبت شد. تیم دنج نو از طریق روش انتخابی با شما تماس می‌گیرد.",
  duplicate: "این درخواست قبلاً در دنج نو ثبت شده است؛ نیازی به ارسال دوباره نیست.",
  unconfirmed:
    "درخواست شما ثبت شد، اما تأیید ارسال اطلاع‌رسانی دریافت نشد. لطفاً برای اطمینان از دریافت، پیام را در واتساپ هم بفرستید.",
  rejected:
    "ارسال درخواست با مشکل مواجه شد یا ثبت آن تأیید نشد. لطفاً دوباره تلاش کنید یا از دکمه واتساپ استفاده کنید.",
  network:
    "ارسال درخواست با مشکل مواجه شد. لطفاً اتصال اینترنت را بررسی کنید یا از دکمه واتساپ استفاده کنید.",
} as const;

export const NETWORK_FAILURE: Outcome = {
  status: { type: "error", message: MESSAGES.network },
  fallback: true,
  reset: false,
};

/**
 * Same rules as the live site: a submission only counts as received when the
 * endpoint answers with valid JSON and `success: true`.
 *  - duplicate && !stored   → already on file, nothing more to do
 *  - stored && notified     → received
 *  - stored only            → saved, but the team may not have been alerted;
 *                             keep the WhatsApp fallback visible
 *  - anything else          → failed
 */
export function interpretResponse(ok: boolean, data: unknown): Outcome {
  if (ok && typeof data === "object" && data !== null && (data as { success?: unknown }).success === true) {
    const { duplicate, stored, notified } = data as { duplicate?: unknown; stored?: unknown; notified?: unknown };
    if (duplicate === true && stored === false) {
      return { status: { type: "success", message: MESSAGES.duplicate }, fallback: false, reset: true };
    }
    if (stored === true && notified === true) {
      return { status: { type: "success", message: MESSAGES.success }, fallback: false, reset: true };
    }
    if (stored === true) {
      return { status: { type: "warning", message: MESSAGES.unconfirmed }, fallback: true, reset: false };
    }
  }
  return { status: { type: "error", message: MESSAGES.rejected }, fallback: true, reset: false };
}

/** Pre-filled WhatsApp message with whatever the visitor has typed so far. */
export function buildWhatsAppUrl(fields: ContactFields): string {
  const lines = ["سلام، از سایت دنج نو پیام می‌دهم."];
  if (fields.name) lines.push(`نام: ${fields.name}`);
  if (fields.phone) lines.push(`تلفن: ${fields.phone}`);
  if (fields.projectType) lines.push(`نوع پروژه: ${fields.projectType}`);
  if (fields.message) lines.push(`توضیحات: ${fields.message}`);
  if (fields.preferredChannel) lines.push(`روش تماس ترجیحی: ${fields.preferredChannel}`);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export type FieldProblem = "name" | "phoneMissing" | "phoneInvalid";

/** Returns the first problem per field, or an empty object when the form can be sent. */
export function validateContact(fields: ContactFields): { name?: FieldProblem; phone?: FieldProblem } {
  const problems: { name?: FieldProblem; phone?: FieldProblem } = {};
  if (!fields.name) problems.name = "name";
  const digits = toLatinDigits(fields.phone).replace(/\D/g, "");
  if (!fields.phone) problems.phone = "phoneMissing";
  else if (digits.length < 8 || digits.length > 15) problems.phone = "phoneInvalid";
  return problems;
}

/** Stable per attempt, so a retry is de-duplicated instead of creating a second row. */
export function newSubmissionId(): string {
  return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}
