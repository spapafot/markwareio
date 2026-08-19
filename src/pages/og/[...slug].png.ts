import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { site } from '~/data/site';

/**
 * Social cards, rasterised at build time with sharp — which Astro already
 * depends on for image optimisation, so this adds no package.
 *
 * Type is set in a metric-compatible grotesk stack (Arial on Windows/macOS,
 * Liberation Sans on Linux CI) rather than the brand face, because SVG
 * rasterisation cannot reach the self-hosted woff2 files. The composition
 * carries the brand instead: the real mark, the ink field, the amber rule and
 * the dot grid from the hero.
 */

const WIDTH = 1200;
const HEIGHT = 630;

const INK = '#0e0e10';
const PAPER = '#f3f3f5';
const AMBER = '#ffc107';
const MUTED = '#8a8a96';

const SANS = 'Arial, Helvetica, &quot;Liberation Sans&quot;, &quot;DejaVu Sans&quot;, sans-serif';
const MONO =
  '&quot;DejaVu Sans Mono&quot;, &quot;Liberation Mono&quot;, Consolas, &quot;Courier New&quot;, monospace';

/** The Markware glyph, from markware.gr/v2 img/logo2.svg. */
const MARK_PATH =
  'M35.4890933,31.7491501 C34.3640045,29.7523029 30.3389499,26.080311 27.4394065,24.2549253 C27.3954676,22.9227035 24.0202014,16.3664239 21.5537095,15.0842825 C21.5537095,15.0842825 16.6781841,8.05096654 14.8593681,7.85319167 C14.138179,4.79574487 11.0802022,-3.75016695 3.26119458,1.87113828 C3.26119458,1.87113828 0.0291522035,1.8057792 0.000845427066,2.03580921 C-0.0612604853,2.53364167 3.3190756,3.74405787 3.3190756,3.74405787 C3.3190756,3.74405787 5.396455,8.14942957 4.35755406,11.0091015 C3.38456143,13.6883993 5.33899647,20.8371547 15.0630079,24.1560378 C15.0630079,24.1560378 8.82579984,29.4157461 9.38559803,32.5096921 C8.19122106,34.3541763 7.37961931,35.8001398 7.67493926,35.9227942 C8.1857287,36.1358478 8.39908575,38.7086188 8.39739579,38.5528605 C8.38810103,37.5826601 9.27575084,35.6600846 10.4637905,33.5244555 C10.8752949,33.9463186 12.0553073,34.2845731 12.5517321,32.4383913 C12.5517321,32.4383913 11.9163083,32.2741448 11.7439327,31.8140848 C11.7083172,31.7232687 11.6600987,31.637967 11.6007089,31.5607122 C12.6687616,29.7790407 13.8153973,28.0067062 14.7296639,26.6303458 C15.1213114,26.7559711 16.095994,26.8650444 16.3608947,26.3914032 C16.8192955,25.5659266 16.8501372,24.948835 16.6291754,24.3843702 C17.6663863,24.2180016 18.9600483,24.4310553 20.5443828,24.516786 C23.429984,26.096863 26.4875384,27.3442028 26.4875384,27.3442028 C26.4875384,27.3442028 30.6207502,31.1562499 31.5734633,31.1562499 C32.525754,31.1562499 33.2549704,32.1608274 33.56381,32.3641196 C33.9757369,32.637015 33.1742749,31.4779524 33.4336833,31.4779524 C33.6930917,31.4779524 35.1223726,32.3407771 35.1223726,32.3407771 L34.4083659,31.329409 C34.4083659,31.3298334 35.6196424,31.9796045 35.4890933,31.7491501 Z';

const escapeXml = (value: string): string =>
  value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&apos;';
    }
  });

/** Greedy wrap using an average advance width for a bold grotesk. */
function wrap(text: string, fontSize: number, maxWidth: number, maxLines: number): string[] {
  const perChar = fontSize * 0.53;
  const limit = Math.max(8, Math.floor(maxWidth / perChar));
  const lines: string[] = [];
  let line = '';

  for (const word of text.split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length <= limit) {
      line = candidate;
    } else {
      if (line) lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);

  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = `${kept[maxLines - 1]!.replace(/[.,;:]$/, '')}…`;
    return kept;
  }
  return lines;
}

type CardProps = { eyebrow: string; title: string };

function card({ eyebrow, title }: CardProps): string {
  const fontSize = title.length > 42 ? 66 : title.length > 24 ? 80 : 94;
  const lines = wrap(title, fontSize, 830, 3);
  const lineHeight = fontSize * 1.06;
  // Bottom-anchored block so one-, two- and three-line titles all sit well.
  const firstBaseline = 476 - (lines.length - 1) * lineHeight;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse">
      <circle cx="13" cy="13" r="1.7" fill="#ffffff" fill-opacity="0.17"/>
    </pattern>
    <linearGradient id="fade" x1="1" y1="0" x2="0" y2="0">
      <stop offset="0" stop-color="#ffffff" stop-opacity="1"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <mask id="fademask">
      <rect x="620" y="0" width="580" height="${HEIGHT}" fill="url(#fade)"/>
    </mask>
  </defs>

  <rect width="${WIDTH}" height="${HEIGHT}" fill="${INK}"/>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#dots)" mask="url(#fademask)"/>

  <g transform="translate(72, 64)">
    <circle cx="21" cy="21" r="21" fill="${PAPER}"/>
    <g transform="translate(10.6, 11.2) scale(0.586)"><path d="${MARK_PATH}" fill="${INK}"/></g>
    <text x="58" y="29" font-family="${SANS}" font-size="27" font-weight="700" fill="${PAPER}" letter-spacing="-0.6">Markware</text>
  </g>

  <text x="72" y="${firstBaseline - fontSize - 34}" font-family="${MONO}" font-size="21" fill="${AMBER}" letter-spacing="3.4">${escapeXml(eyebrow.toUpperCase())}</text>

  ${lines
    .map(
      (line, index) =>
        `<text x="72" y="${firstBaseline + index * lineHeight}" font-family="${SANS}" font-size="${fontSize}" font-weight="700" fill="${PAPER}" letter-spacing="-2.6">${escapeXml(line)}</text>`,
    )
    .join('\n  ')}

  <rect x="72" y="530" width="88" height="7" fill="${AMBER}"/>
  <text x="1128" y="543" text-anchor="end" font-family="${MONO}" font-size="21" fill="${MUTED}" letter-spacing="1.2">${site.domain}</text>
</svg>`;
}

export const getStaticPaths = (async () => {
  const pages: { slug: string; props: CardProps }[] = [
    { slug: 'index', props: { eyebrow: 'Digital product studio', title: 'We build digital products that work.' } },
    { slug: 'contact', props: { eyebrow: 'Contact', title: 'Get a quote' } },
    { slug: 'thank-you', props: { eyebrow: 'Enquiry sent', title: 'Thanks, we have it.' } },
    { slug: '404', props: { eyebrow: '404', title: 'That page does not exist.' } },
  ];

  return pages.map(({ slug, props }) => ({ params: { slug }, props }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<CardProps> = async ({ props }) => {
  const png = await sharp(Buffer.from(card(props)))
    .png({ compressionLevel: 9 })
    .toBuffer();

  return new Response(new Uint8Array(png), {
    headers: {
      'content-type': 'image/png',
      'cache-control': 'public, max-age=31536000, immutable',
    },
  });
};
