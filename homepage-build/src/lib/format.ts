const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/**
 * 480 → «۴۸۰». Deliberately not Intl-based: the output must be identical in
 * Node (prerender) and in every browser so hydration never mismatches.
 */
export function toFa(value: number | string): string {
  return String(value).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

/**
 * Persian and Arabic-Indic digits → Latin. Phone numbers typed on a Persian
 * keyboard are otherwise not dialable or copyable once stored.
 */
export function toLatinDigits(value: string): string {
  return value
    .replace(/[\u06F0-\u06F9]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 0x06f0 + 48))
    .replace(/[\u0660-\u0669]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 0x0660 + 48));
}
