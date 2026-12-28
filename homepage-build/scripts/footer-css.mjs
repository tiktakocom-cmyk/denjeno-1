/** Export only the homepage footer's styles, namespaced for the legacy pages. */
import { readFileSync } from 'node:fs';
import postcss from 'postcss';

const page = readFileSync(process.argv[2], 'utf8');
const footer = page.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/)?.[0];
const css = [...page.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].at(-1)?.[1];
if (!footer || !css?.includes('@layer utilities')) throw new Error('Build the homepage before exporting the footer');
const classes = new Set([...footer.matchAll(/\bclass="([^"]+)"/g)].flatMap(match => match[1].split(/\s+/)));
const root = 'footer.denjeno-shared-footer';
const output = postcss.root();
const layers = new Set(['theme', 'base', 'components', 'utilities']);
const scoped = (selector) => `${root} ${selector}`;
const classAtStart = /^\.((?:\\[^\s]|[\w-])+)/;
const unescapeClass = (token) => token.replace(/\\(.)/g, '$1');

function collect(nodes, target, layer) {
  for (const node of nodes) {
    if (node.type === 'atrule' && ['media', 'supports'].includes(node.name)) {
      const wrapper = node.clone({ nodes: [] });
      collect(node.nodes ?? [], wrapper, layer);
      if (wrapper.nodes.length) target.append(wrapper);
    } else if (node.type === 'rule') {
      if (layer === 'theme') {
        if (node.selectors.includes(':root')) target.append(node.clone({ selector: root }));
        continue;
      }
      const selectors = node.selectors.flatMap((selector) => {
        if (layer === 'base') {
          // Only resets affecting nodes in the shared footer. Keep the page's
          // html/body rules and all host-page focus/form/layout styles intact.
          if (['*', ':before', ':after', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'a', 'p', 'li', 'ol', 'ul', 'menu', 'img', 'svg', ':focus-visible'].includes(selector)) {
            return [scoped(selector), ...(['*', ':before', ':after'].includes(selector) ? [root + (selector === '*' ? '' : selector)] : [])];
          }
          return selector === '.on-dark :focus-visible' ? [`${root}.on-dark :focus-visible`] : [];
        }
        const token = selector.replace(/^:where\(/, "").match(classAtStart)?.[1];
        if (!token || !classes.has(unescapeClass(token))) return [];
        return [scoped(selector), `${root}${selector}`];
      });
      if (selectors.length) target.append(node.clone({ selector: selectors.join(',') }));
    }
  }
}

const fontFiles = ['vazirmatn-arabic-wght-normal.woff2', 'vazirmatn-latin-wght-normal.woff2', 'lalezar-arabic-400-normal.woff2'];
const parsed = postcss.parse(css);
for (const [i, font] of parsed.nodes.filter(node => node.name === 'font-face').entries()) {
  if (!fontFiles[i]) throw new Error('Unexpected homepage font; update the shared footer font mapping');
  const face = font.clone();
  face.walkDecls('font-family', declaration => { declaration.value = 'DenjenoFooter' + declaration.value; });
  face.walkDecls('src', declaration => { declaration.value = `url(../fonts/${fontFiles[i]}) format("woff2")`; });
  output.append(face);
}
for (const node of parsed.nodes) if (node.name === 'layer' && layers.has(node.params)) collect(node.nodes, output, node.params);
output.walkDecls(/^(--font-sans|--font-display)$/, declaration => {
  declaration.value = declaration.value.replace(/Vazirmatn|Lalezar/g, name => `DenjenoFooter${name}`);
});
output.prepend(postcss.comment({ text: 'Generated from the built homepage by scripts/sync-footer.py. Do not edit.' }));
// Set the inherited homepage body defaults locally. Inserting this before the
// scoped utility rules lets the text-white utility win on the footer itself.
const defaults = postcss.parse(`${root}{font-family:var(--font-sans);font-size:1rem;line-height:1.75;direction:rtl;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;--tw-border-style:solid}`).first;
const firstScoped = output.nodes.find(node => node.selector === root);
output.insertAfter(firstScoped, defaults);
process.stdout.write(output.toString() + '\n');
