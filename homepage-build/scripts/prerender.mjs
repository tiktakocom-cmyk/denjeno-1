/**
 * Prerender — writes the React app's HTML into index.html, so the page content
 * (question headings, answers, prices, FAQ) is in the document itself and can
 * be read by crawlers and answer engines that do not run JavaScript. The
 * browser enhances that markup with the small DOM entry point.
 *
 *   node scripts/prerender.mjs           update index.html
 *   node scripts/prerender.mjs --check   exit 1 if index.html is out of date
 *
 * Run it after any change under src/, before `npm run build`.
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createServer } from "vite";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const INDEX = path.join(ROOT, "index.html");

const START = "<!--prerender:start-->";
const END = "<!--prerender:end-->";

/** Runs `task` with a loader for modules under src/ (TypeScript, JSX, asset imports). */
export async function withSource(task) {
  const vite = await createServer({
    root: ROOT,
    logLevel: "error",
    appType: "custom",
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  try {
    return await task((id) => vite.ssrLoadModule(id));
  } finally {
    await vite.close();
  }
}

/** Splits index.html around the prerendered root element. */
export function splitAtRoot(html) {
  const start = html.indexOf(START);
  const end = html.indexOf(END);
  if (start === -1 || end === -1 || end < start) {
    throw new Error("prerender markers are missing from index.html");
  }
  return {
    before: html.slice(0, start + START.length),
    current: html.slice(start + START.length, end),
    after: html.slice(end),
  };
}

/** React SSR emits these prop names; serialize HTML attributes in standard form. */
const normalizeHtmlAttributes = (markup) => markup.replace(
  /\b(imageSrcSet|imageSizes|fetchPriority)=/g,
  (_, name) => `${name.toLowerCase()}=`,
);

/** Keep the generated root stable across rebuilds. */
export const wrapRoot = (markup) => `<div id="root">${normalizeHtmlAttributes(markup)}</div>`;

async function main() {
  const checkOnly = process.argv.includes("--check");
  const markup = await withSource(async (load) => (await load("/src/entry-server.tsx")).render());
  const original = await readFile(INDEX, "utf8");
  const { minimum, maximum } = JSON.parse(await readFile(new URL("../../data/cabinet-pricing.json", import.meta.url), "utf8"));
  const fa = new Intl.NumberFormat("fa-IR", { useGrouping: false });
  const input = original.replace(/("priceRange":\s*")[^"]+("[,\s])/,
    (_, open, close) => `${open}${fa.format(minimum)} تا ${fa.format(maximum)} میلیون تومان به‌ازای هر متر طول کابینت${close}`);
  const { before, current, after } = splitAtRoot(input);
  const next = wrapRoot(markup);

  if (current === next && original === input) {
    console.log("prerender: index.html is up to date");
    return;
  }
  if (checkOnly) {
    console.error("prerender: index.html is out of date — run `node scripts/prerender.mjs`");
    process.exitCode = 1;
    return;
  }
  await writeFile(INDEX, before + next + after);
  console.log(`prerender: wrote ${(Buffer.byteLength(next) / 1024).toFixed(1)} kB of markup into index.html`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
