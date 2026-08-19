/**
 * Post-build smoke test over dist/.
 *
 * Checks internal links resolve, heading order is sane, images carry alt text,
 * structured data parses, metadata is present and unique, and reports payload
 * sizes. Zero dependencies — it only parses HTML this project generated.
 *
 * Run: npm run build && node scripts/audit.mjs
 */
import { readFile, readdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, relative, resolve, dirname } from 'node:path';
import { gzipSync } from 'node:zlib';

const ROOT = resolve(dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const DIST = join(ROOT, 'dist');

const problems = [];
const notes = [];
const fail = (page, message) => problems.push(`${page}: ${message}`);

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

if (!existsSync(DIST)) {
  console.error('dist/ not found — run `npm run build` first.');
  process.exit(1);
}

const files = await walk(DIST);
const htmlFiles = files.filter((file) => file.endsWith('.html'));

/** Every path this build can actually serve. */
const served = new Set();
for (const file of files) {
  let route = '/' + relative(DIST, file).split('\\').join('/');
  served.add(route);
  if (route.endsWith('/index.html')) served.add(route.slice(0, -'/index.html'.length) || '/');
}

const titles = new Map();
const descriptions = new Map();

/** route -> set of element ids, so cross-page anchors can be verified. */
const idsByRoute = new Map();
for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  const route = ('/' + relative(DIST, file).split('\\').join('/')).replace(/\/index\.html$/, '') || '/';
  idsByRoute.set(
    route,
    new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])),
  );
}

for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  const route = ('/' + relative(DIST, file).split('\\').join('/')).replace(/\/index\.html$/, '') || '/';
  const page = route === '' ? '/' : route;

  // --- Metadata ---------------------------------------------------------
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  const ogImage = html.match(/<meta property="og:image" content="([^"]*)"/)?.[1];

  if (!title) fail(page, 'missing <title>');
  if (!description) fail(page, 'missing meta description');
  if (!canonical) fail(page, 'missing canonical');
  if (canonical?.endsWith('/') && canonical !== 'https://markware.io/')
    fail(page, `canonical has a trailing slash: ${canonical}`);

  if (title) {
    if (titles.has(title)) fail(page, `duplicate <title> shared with ${titles.get(title)}`);
    else titles.set(title, page);
  }
  if (description) {
    if (descriptions.has(description))
      fail(page, `duplicate description shared with ${descriptions.get(description)}`);
    else descriptions.set(description, page);
  }

  // OG image must be a file this build produced.
  if (ogImage) {
    const path = ogImage.replace(/^https?:\/\/[^/]+/, '');
    if (!served.has(path)) fail(page, `og:image not generated: ${path}`);
  }

  // --- Headings ---------------------------------------------------------
  const headings = [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((match) => ({
    level: Number(match[1]),
    text: match[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(),
  }));

  const h1s = headings.filter((heading) => heading.level === 1);
  if (h1s.length !== 1) fail(page, `expected exactly one h1, found ${h1s.length}`);

  let previous = 0;
  for (const heading of headings) {
    if (previous && heading.level > previous + 1)
      fail(page, `heading jumps h${previous} → h${heading.level} ("${heading.text.slice(0, 40)}")`);
    previous = heading.level;
    if (!heading.text) fail(page, `empty h${heading.level}`);
  }

  // --- Images -----------------------------------------------------------
  for (const img of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt=/.test(img[0])) fail(page, `img without alt: ${img[0].slice(0, 90)}`);
  }

  // --- Links ------------------------------------------------------------
  for (const link of html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)) {
    const href = link[1];
    if (/^(https?:|mailto:|tel:|#)/.test(href)) continue;

    const [path, hash] = href.split('#');
    const target = path || page;
    if (!served.has(target)) {
      fail(page, `broken internal link: ${href}`);
      continue;
    }

    // Anchors are verified on whichever page they point at, not just this one.
    if (hash) {
      const ids = idsByRoute.get(target);
      if (!ids) fail(page, `anchor target is not an HTML page: ${href}`);
      else if (!ids.has(hash)) fail(page, `anchor not found on ${target}: #${hash}`);
    }
  }

  // --- Structured data ---------------------------------------------------
  for (const block of html.matchAll(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
  )) {
    try {
      const data = JSON.parse(block[1]);
      if (!data['@context']) fail(page, 'JSON-LD missing @context');
      if (!Array.isArray(data['@graph']) || data['@graph'].length === 0)
        fail(page, 'JSON-LD @graph is empty');
      for (const node of data['@graph'] ?? []) {
        if (!node['@type']) fail(page, 'JSON-LD node without @type');
      }
    } catch (error) {
      fail(page, `JSON-LD does not parse: ${error.message}`);
    }
  }

  // --- Payload ----------------------------------------------------------
  const gz = gzipSync(Buffer.from(html)).length;
  notes.push({ page, raw: Buffer.byteLength(html), gz });
}

// --- Assets -------------------------------------------------------------
const assets = { css: 0, js: 0, fonts: 0, images: 0 };
for (const file of files) {
  const size = (await stat(file)).size;
  if (file.endsWith('.css')) assets.css += size;
  else if (file.endsWith('.js')) assets.js += size;
  else if (file.endsWith('.woff2')) assets.fonts += size;
  else if (/\.(png|jpe?g|webp|avif|svg)$/.test(file)) assets.images += size;
}

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

console.log('\nPages\n' + '-'.repeat(58));
for (const note of notes.sort((a, b) => b.gz - a.gz)) {
  console.log(`${note.page.padEnd(30)} ${kb(note.raw).padStart(10)} ${('gz ' + kb(note.gz)).padStart(14)}`);
}

console.log('\nAssets\n' + '-'.repeat(58));
console.log(`CSS    ${kb(assets.css)}`);
console.log(`JS     ${kb(assets.js)}`);
console.log(`Fonts  ${kb(assets.fonts)}  (unicode-range split; a page loads only what it uses)`);
console.log(`Images ${kb(assets.images)}`);

// --- Dead scoped CSS -----------------------------------------------------
// Astro scopes styles per component. A rule written in component A that targets
// an element rendered by component B silently never matches. This finds those:
// for every `.class[data-astro-cid-x]` selector, at least one element in the
// build must carry both that class and that cid.

/** cid -> set of classes seen on elements carrying it. */
const classesByCid = new Map();
for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  for (const tag of html.matchAll(/<[a-z][^>]*>/gi)) {
    const cids = [...tag[0].matchAll(/data-astro-cid-([a-z0-9]+)/g)].map((m) => m[1]);
    if (cids.length === 0) continue;
    const classAttr = tag[0].match(/\sclass="([^"]*)"/)?.[1] ?? '';
    const classes = classAttr.split(/\s+/).filter(Boolean);
    for (const cid of cids) {
      if (!classesByCid.has(cid)) classesByCid.set(cid, new Set());
      const bucket = classesByCid.get(cid);
      for (const cls of classes) bucket.add(cls);
    }
  }
}

const cssFile = files.find((file) => file.endsWith('.css'));
const dead = new Set();
if (cssFile) {
  const css = await readFile(cssFile, 'utf8');
  for (const match of css.matchAll(/\.([A-Za-z0-9_-]+)\[data-astro-cid-([a-z0-9]+)\]/g)) {
    const [, cls, cid] = match;
    if (!classesByCid.get(cid)?.has(cls)) dead.add(`.${cls}[cid ${cid}]`);
  }
}

// Classes that legitimately only render under a condition none of the current
// content entries meet. Anything else here is a real scoping mistake.
const CONDITIONAL = new Set([
  // Only render when a project has real screenshot files attached.
  'pj__shots',
  'pj__shots-label',
  'pj__shot-list',
  'pj__caption',
]);

console.log('\nScoped CSS reachability\n' + '-'.repeat(58));
const realDead = [...dead].filter((entry) => !CONDITIONAL.has(entry.slice(1).split('[')[0]));
if (realDead.length === 0) {
  console.log(`All scoped selectors match rendered elements${dead.size ? ` (${dead.size} conditional skipped)` : ''}.`);
} else {
  for (const entry of realDead) fail('scoped css', `rule never matches any element: ${entry}`);
  console.log(`${realDead.length} unreachable selector(s) — listed below.`);
}

// --- Contrast ------------------------------------------------------------
// Every foreground/background pair the design system actually produces,
// including the alpha-composited ones, checked against WCAG AA.

const hex = (value) => {
  const n = parseInt(value.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** Composite a foreground at `alpha` over an opaque background. */
const over = (fg, bg, alpha) => hex(fg).map((c, i) => c * alpha + hex(bg)[i] * (1 - alpha));

const luminance = (rgb) => {
  const [r, g, b] = rgb.map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const ratio = (fg, bg) => {
  const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
};

const PAPER = '#ffffff';
const WARM = '#f6f5f2';
const INK = '#0e0e10';
const AMBER = '#ffc107';

const pairs = [
  ['body text on paper', hex(INK), hex(PAPER), 4.5],
  ['muted text on paper', hex('#56565f'), hex(PAPER), 4.5],
  ['muted text on warm', hex('#56565f'), hex(WARM), 4.5],
  ['nav link on paper (74%)', over(INK, PAPER, 0.74), hex(PAPER), 4.5],
  ['body text on ink', hex('#f3f3f5'), hex(INK), 4.5],
  ['muted text on ink', hex('#9c9ca8'), hex(INK), 4.5],
  ['client name on warm (62%)', over(INK, WARM, 0.62), hex(WARM), 4.5],
  ['text on amber band', hex(INK), hex(AMBER), 4.5],
  ['muted on amber band (72%)', over(INK, AMBER, 0.72), hex(AMBER), 4.5],
  // The amber fill alone is 1.63:1 on white, so the primary button carries an
  // ink border. That border, not the fill, is what satisfies WCAG 1.4.11.
  ['primary button border on paper', hex(INK), hex(PAPER), 3],
  ['primary button border on warm', hex(INK), hex(WARM), 3],
  ['control border on paper (48%)', over(INK, PAPER, 0.48), hex(PAPER), 3],
  ['control border on warm (48%)', over(INK, WARM, 0.48), hex(WARM), 3],
  ['control border on ink (48%)', over('#ffffff', INK, 0.48), hex(INK), 3],
  ['control border on amber (60%)', over(INK, AMBER, 0.6), hex(AMBER), 3],
  ['field error text', hex('#b32424'), hex(PAPER), 4.5],
  ['success status text', hex('#1c6b3a'), hex(PAPER), 4.5],
  ['panel muted (light surface)', hex('#6b6b76'), hex('#ffffff'), 4.5],
  ['panel muted (light raised)', hex('#6b6b76'), hex('#f7f7f9'), 4.5],
  ['panel muted (dark surface)', hex('#8a8a96'), hex('#101015'), 4.5],
  ['panel muted (dark raised)', hex('#8a8a96'), hex('#17171d'), 4.5],
  ['panel body on light raised', hex('#16161a'), hex('#f7f7f9'), 4.5],
  ['focus ring on paper', hex(INK), hex(PAPER), 3],
  ['focus ring on ink', hex(AMBER), hex(INK), 3],
];

console.log('\nContrast (WCAG AA)\n' + '-'.repeat(58));
for (const [label, fg, bg, required] of pairs) {
  const value = ratio(fg, bg);
  const ok = value >= required;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label.padEnd(32)} ${value.toFixed(2)}:1  (needs ${required})`);
  if (!ok) fail('design tokens', `contrast ${label} is ${value.toFixed(2)}:1, needs ${required}:1`);
}

console.log('\nResult\n' + '-'.repeat(58));
if (problems.length === 0) {
  console.log(`No problems found across ${htmlFiles.length} pages.`);
} else {
  console.log(`${problems.length} problem(s):\n`);
  for (const problem of problems) console.log(`  • ${problem}`);
  process.exitCode = 1;
}
