/**
 * Homepage consistency checks. Run after editing content, pricing or layout:
 *
 *   node scripts/check-home.mjs
 *
 * Exits non-zero if any of these drift apart:
 *   FAQ      src/content/faq.ts  ↔  FAQPage JSON-LD in index.html  ↔  rendered panels
 *   Pricing  src/content/pricing.ts  ↔  schema priceRange  ↔  price card  ↔  estimator
 *   Layout   one H1, the three question H2s on their sections, no skipped levels
 *   Build    prerendered markup is current; dist/index.html (if built) matches
 */
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { INDEX, ROOT, splitAtRoot, withSource, wrapRoot } from "./prerender.mjs";

const results = [];
const check = (group, name, ok, detail = "") => results.push({ group, name, ok: Boolean(ok), detail });

const decode = (value) =>
  value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&");

/** Visible text of an HTML fragment. */
const text = (html) =>
  decode(
    html
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<noscript>[\s\S]*?<\/noscript>/g, "")
      .replace(/<[^>]+>/g, ""),
  )
    .replace(/\s+/g, " ")
    .trim();

const ldBlocks = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((match) => ({
    raw: match[0],
    json: JSON.parse(match[1]),
  }));

const findNode = (blocks, type) => {
  for (const { json } of blocks) {
    for (const node of json["@graph"] ?? [json]) {
      if ([].concat(node["@type"]).includes(type)) return node;
    }
  }
  return undefined;
};

const { faq, pricing, site, format, markup } = await withSource(async (load) => ({
  faq: await load("/src/content/faq.ts"),
  pricing: await load("/src/content/pricing.ts"),
  site: await load("/src/content/site.ts"),
  format: await load("/src/lib/format.ts"),
  markup: (await load("/src/entry-server.tsx")).render(),
}));

const indexHtml = await readFile(INDEX, "utf8");
const blocks = ldBlocks(indexHtml);

/* ------------------------------ FAQ ------------------------------ */
{
  const schema = (findNode(blocks, "FAQPage")?.mainEntity ?? []).map((entry) => ({
    question: entry.name,
    answer: entry.acceptedAnswer?.text,
  }));
  const source = faq.FAQ.map(({ question, answer }) => ({ question, answer }));
  const panels = [...markup.matchAll(/<details class="faq-item">([\s\S]*?)<\/details>/g)].map(([, inner]) => {
    const summary = inner.match(/<summary>([\s\S]*?)<\/summary>/)?.[1] ?? "";
    const heading = summary.match(/^<h3>([\s\S]*?)<\/h3>/);
    return {
      headingInSummary: Boolean(heading),
      question: text(heading?.[1] ?? ""),
      answer: text(inner.slice(inner.indexOf("</summary>") + "</summary>".length)),
    };
  });
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const firstDiff = (a, b) => {
    const index = a.findIndex((item, i) => !same(item, b[i]));
    return index === -1 ? "" : `first difference at item ${index + 1}`;
  };

  check("FAQ", "5 questions in the schema, the source and the page",
    schema.length === 5 && source.length === 5 && panels.length === 5,
    `schema ${schema.length}, source ${source.length}, page ${panels.length}`);
  check("FAQ", "source text is identical to the FAQPage schema", same(source, schema), firstDiff(source, schema));
  check("FAQ", "rendered questions and answers are identical to the FAQPage schema",
    same(panels.map(({ question, answer }) => ({ question, answer })), schema),
    firstDiff(panels.map(({ question, answer }) => ({ question, answer })), schema));
  check("FAQ", "every question is an <h3> inside its panel's <summary>",
    panels.length > 0 && panels.every((panel) => panel.headingInSummary));
}

/* ----------------------------- Pricing ----------------------------- */
{
  const { RATE_PER_METER, RATE_RANGE_TEXT, METERS, MATERIALS, TIERS, estimate, clampMeters, estimateWhatsAppUrl } = pricing;
  const { toFa } = format;

  const priceRange = findNode(blocks, "HomeAndConstructionBusiness")?.priceRange ?? "";
  check("Pricing", "schema priceRange states the same per-metre range",
    priceRange.startsWith(RATE_RANGE_TEXT), `schema: «${priceRange}» · source: «${RATE_RANGE_TEXT}»`);

  const card = text(markup.match(/<li id="plan-full"[\s\S]*?<\/article>/)?.[0] ?? "");
  check("Pricing", "price card shows the range", card.includes(RATE_RANGE_TEXT), RATE_RANGE_TEXT);

  const estimatorSection = text(markup.match(/<section id="estimator"[\s\S]*?<\/section>/)?.[0] ?? "");
  check("Pricing", "estimator copy quotes the range", estimatorSection.includes(`${RATE_RANGE_TEXT} به‌ازای هر متر طول`));

  const initial = estimate(METERS.initial);
  const shown = text(markup.match(/<span id="est-amount"[^>]*>([\s\S]*?)<\/span>/)?.[1] ?? "");
  check("Pricing", "estimator opens on metres × range",
    shown === `${toFa(initial.low)} تا ${toFa(initial.high)}`,
    `${METERS.initial} m → ${initial.low}–${initial.high}, page shows «${shown}»`);

  let mathsOk = true;
  for (let m = METERS.min; m <= METERS.max; m++) {
    const { low, high } = estimate(m);
    if (low !== m * RATE_PER_METER.min || high !== m * RATE_PER_METER.max) mathsOk = false;
  }
  check("Pricing", `estimate = metres × ${RATE_PER_METER.min}–${RATE_PER_METER.max} for every slider position`, mathsOk);

  // Worked examples published in the price guide (cabinet-price/).
  const published = Object.fromEntries([6, 8, 10, 12].map(m => [m, [m * RATE_PER_METER.min, m * RATE_PER_METER.max]]));
  check("Pricing", "matches the examples in the price guide (6, 8, 10, 12 m)",
    Object.entries(published).every(([m, [low, high]]) => {
      const result = estimate(Number(m));
      return result.low === low && result.high === high;
    }));

  check("Pricing", "slider input is clamped to its bounds",
    clampMeters(0) === METERS.min && clampMeters(99) === METERS.max && clampMeters(7.4) === 7);

  const expectedMessage = [
    "سلام، از برآوردگر سایت دنج نو پیام می‌دهم:",
    `متریال: ${MATERIALS[0].label}`,
    `متراژ تقریبی: ${METERS.initial} متر طول`,
    `سطح یراق و صفحه: ${TIERS[0].label}`,
    `بازه برآورد اولیه: ${initial.low} تا ${initial.high} میلیون تومان`,
  ].join("\n");
  const url = estimateWhatsAppUrl(METERS.initial, MATERIALS[0].label, TIERS[0].label);
  const href = decode(markup.match(/id="est-wa-link"[^>]*href="([^"]+)"|href="([^"]+)"[^>]*id="est-wa-link"/)?.slice(1).find(Boolean) ?? "");
  check("Pricing", "WhatsApp link carries the default estimate",
    href === url && decodeURIComponent(url.split("?text=")[1] ?? "") === expectedMessage);
}

/* ------------------------------ Layout ------------------------------ */
{
  const headings = [...markup.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map(([, level, inner]) => ({
    level: Number(level),
    text: text(inner),
  }));
  check("Layout", "exactly one H1", headings.filter((heading) => heading.level === 1).length === 1);

  for (const { id, text: question } of Object.values(site.QUESTIONS)) {
    const section = markup.match(new RegExp(`<section id="${id}"[^>]*aria-labelledby="([^"]+)"`));
    const title = section ? markup.match(new RegExp(`<h2 id="${section[1]}"[^>]*>([\\s\\S]*?)</h2>`)) : null;
    check("Layout", `#${id} is headed by the question H2`, title && text(title[1]) === question, question);
  }

  const skipped = headings.find((heading, index) => index > 0 && heading.level > headings[index - 1].level + 1);
  check("Layout", "no skipped heading levels", !skipped, skipped ? `«${skipped.text}» is h${skipped.level}` : "");
  check("Layout", "one <main> landmark and one prerendered root",
    (markup.match(/<main\b/g) ?? []).length === 1 && (indexHtml.match(/<div id="root">/g) ?? []).length === 1);
}

/* ------------------------------- Build ------------------------------- */
{
  check("Build", "prerendered markup in index.html is current",
    splitAtRoot(indexHtml).current === wrapRoot(markup), "run: node scripts/prerender.mjs");

  const distPath = path.join(ROOT, "dist/index.html");
  const built = await access(distPath).then(() => true, () => false);
  if (built) {
    const dist = await readFile(distPath, "utf8");
    check("Build", "dist/index.html carries the same structured data",
      blocks.length === 3 && blocks.every((block) => dist.includes(block.raw)));
    check("Build", "dist/index.html carries the current prerendered markup",
      dist.includes(wrapRoot(markup)), "run: npm run build");
  } else {
    console.log("(dist/index.html not found — build checks skipped)");
  }
}

/* ------------------------------ Report ------------------------------ */
let group = "";
for (const result of results) {
  if (result.group !== group) {
    group = result.group;
    console.log(`\n${group}`);
  }
  console.log(`  ${result.ok ? "✓" : "✗"} ${result.name}${!result.ok && result.detail ? ` — ${result.detail}` : ""}`);
}
const failed = results.filter((result) => !result.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exitCode = failed ? 1 : 0;
