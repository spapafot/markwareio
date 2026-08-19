# markware.io

The Markware website: a digital product and technology studio. Astro, TypeScript
and Tailwind, output as static HTML with no client-side framework.

## Requirements

Node 20 or newer.

```bash
npm install
npm run dev        # http://localhost:4321
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | Static build into `dist/` |
| `npm run preview` | Serve the built output |
| `npm run check` | Astro + TypeScript diagnostics |
| `npm run audit` | Post-build checks (see below) |
| `npm run verify` | check → build → audit, in one go |
| `npm run deploy` | Build, then deploy to Cloudflare Workers on markware.io |
| `npm run types` | Regenerate Worker `Env` types from `wrangler.jsonc` |
| `npm run icons` | Regenerate favicons from `public/favicon.svg` |
| `node scripts/extract-greece.mjs` | Rebuild `src/data/greece-map.ts` from GeoMix's GeoJSON |

`npm run audit` runs against `dist/` and fails the run on: broken internal
links, missing or duplicate titles and descriptions, canonical problems, more or
fewer than one `h1` per page, skipped heading levels, images without `alt`,
anchors pointing at ids that do not exist, JSON-LD that does not parse, OG
images that were never generated, scoped CSS rules that can never match an
element, and colour pairs that fall below WCAG AA.

That last pair of checks exists because both failure modes are invisible in
review: Astro scopes styles per component, so a rule written in one component
that targets an element rendered by another silently does nothing, and amber on
white looks fine to most people while failing contrast outright.

## Pages

It is a one-page site. The landing page is the site; the other three routes
exist only to serve the enquiry form and the host.

```text
/               the site
  Hero .................... "We build digital products that work."
  #services ............... the six areas, full depth (01–06)
  #work ................... slider, two projects at a time
  We have also worked with
  From idea to production
  The tools we reach for
  Why Markware
  Get a quote

/contact        the enquiry form
/thank-you      where the form lands when JavaScript is off
/404            for the host
```

Everything else was folded in and is 301'd back to `/` by `public/_redirects`,
which Cloudflare applies and `astro preview` does not: `/services`, `/about`,
`/work` and `/work/*`.

Two consequences worth knowing:

- **Project cards link straight to the live product.** There are no case-study
  pages, so a card's title is a single outbound link to versioncontrol.gr,
  plugandplay.gr and so on.
- **The nav is anchors.** "Services" and "Work" point at `/#services` and
  `/#work`, and the hero's capability strip doubles as a jump nav — each pill
  links to its own `#id` further down.

The work slider is a `scroll-snap` container: swipe, trackpad and keyboard all
work with no JavaScript, and the prev/next buttons stay `hidden` until the
script runs so they are never present but inert.

## Structure

```text
src/
  components/
    layout/      BaseHead, Section, PageHeader, Footer
    navigation/  Header (sticky, no-JS mobile menu)
    sections/    Landing page sections
    services/    ServiceBlock
    ui/          Button, Logo, Arrow
    work/        WorkCard, ProductSurface + surfaces/
  content/
    work/        One short markdown file per project
  content.config.ts
  data/          site, services, technologies, clients, greece-map
  layouts/       BaseLayout
  pages/         index, contact, thank-you, 404, robots.txt, og/
  styles/global.css
worker/            Cloudflare Worker for the contact form
public/_redirects  Host-level redirects for the folded-in routes
scripts/           Audit, icon generation, Greece map extraction
```

## Design system

`src/styles/global.css` holds every token. Two ideas carry most of the weight.

**Surfaces.** A section declares `data-surface="paper | warm | ink | amber"` and
everything inside it re-resolves against that surface: `--surface`,
`--surface-fg`, `--surface-muted`, `--surface-line`, `--surface-accent`,
`--surface-control`. Components never hard-code a colour for a given background.

`--surface-line` is for decorative hairlines. `--surface-control` is for the
border of anything interactive and is held at 3:1 against its surface, because
WCAG 1.4.11 applies to control boundaries. They are deliberately different
values; do not swap one for the other.

**Type.** Quicksand for display, Inter for text, JetBrains Mono for technical
labels, all self-hosted and subset by Astro's font pipeline. The scale is fluid
via `clamp()` in the `--text-*` tokens.

Inherited from markware.gr/v2: Quicksand, the `#FFC107` accent and the capability
palette (`#FEE123 #8BFDF9 #D6AEFF #FFC7DE #CDDC39 #FF8465`), which was the colour
set cycling through the old hero canvas.

### Motion

The hero reinterprets that canvas: a dot field where an expanding ring reveals a
coloured copy of itself as it passes through. It is CSS masks and one registered
`@property`, with no canvas, no library and no per-cell DOM. A ~700 byte script
moves the ring's origin to the pointer; without it the field still animates.

Section entrances use `animation-timeline: view()`, so there is no scroll
listener. `prefers-reduced-motion: reduce` turns off the hero pulse, the reveals
and the terminal caret.

## Adding a project

Add `src/content/work/<slug>.md` with the handful of fields a card renders:

```yaml
title: Wildfire Airforce
url: https://markware.gr/fire/     # cards link straight here
shortDescription: Scoop the lakes. Douse the flames. Save the mountain.
tags: [Game, Real-time 3D, WebGL]  # the card shows the first three
surface: fire                      # which coded panel to draw, optional
accent: spark                      # capability palette colour
featured: true                     # false keeps it out of the slider
order: 5
```

Files starting with `_` are excluded from the build. The schema is deliberately
small: with no case-study pages there is nothing to hold long-form copy, so
long-form fields are not there to be filled in and forgotten.

### Project imagery

Each project renders a coded interface panel from
`src/components/work/surfaces/`, drawn to match the real product screen by
screen: VersionControl's phosphor-green mission view, GeoMix's navy quiz map,
Plug & Play's chat widget and handoff, Funded's tender table, and Wildfire
Airforce's low-poly valley with its HUD. They cost no image bytes and stay sharp
at any resolution.

GeoMix's map is the real thing. `scripts/extract-greece.mjs` reads the GeoJSON
that GeoMix itself ships, projects and simplifies it with Douglas-Peucker, and
writes `src/data/greece-map.ts` — 354 KB of source down to about 10 KB of path
data. Re-run it if the region set ever changes.

One known trade-off: these panels are scaled depictions of interfaces, so their
text renders small, exactly as a screenshot would. Lighthouse counts that as
document text, which costs `/work` (five panels, little prose) four points on
Best Practices via the `font-size` audit. Swapping in real screenshots removes
it, because an image carries no text nodes.

To use real screenshots instead, add `coverImage` and `screenshots` to the
frontmatter. A real image always takes precedence, and no component changes are
needed:

```yaml
coverImage: ./cover.png
screenshots:
  - src: ./dashboard.png
    alt: The tender search results
    caption: Optional
```

#### What to supply

**Deliver PNG at 2560 × 1760 (16:11).** Do not pre-compress, pre-resize or
export as JPEG.

- **PNG, lossless.** These are flat-colour, text-heavy UI captures. JPEG rings
  around type, and the build re-encodes to a lossy format anyway, so a lossy
  source compounds the damage. Source weight does not matter; nothing you hand
  over is served to a browser.
- **2560 px wide.** A card fills half the container, so about 628 CSS px, which
  is ~1256 at 2x. Supplying 2560 leaves headroom if a card is ever shown larger,
  and costs nothing: Astro clamps srcset candidates to the source width, so a
  narrower source is the one thing that permanently caps sharpness.
- **16:11.** The coded panels use `aspect-ratio: 16/11`. Matching it means real
  and coded panels sit at identical heights, so a half-migrated portfolio still
  looks deliberate. Other ratios render fine, just at a different height.
- **Capture at 1280 CSS px wide with a 2x device pixel ratio**, which produces
  2560 natively. In Chrome DevTools: device toolbar, responsive, 1280 × 880,
  DPR 2, then "Capture screenshot".
- **Screenshot the content, not the browser.** The frame, dots and address bar
  are drawn by `SurfaceFrame.astro`. A captured browser chrome would double up.

#### What the build does with it

`ProductSurface.astro` emits a `<picture>` with an AVIF `<source>` and a WebP
`<img>` fallback, with intrinsic `width`/`height` so there is no layout shift.
Candidates are generated at 420, 628, 940 and 1256 — tuned to the card's actual
slot rather than to the source, because a 2560px variant for a 628px card is
build time spent on bytes no browser will pick.

There is no PNG fallback on purpose: a lossless screenshot at that size runs to
several megabytes and no browser still in use needs it.

### Clients

`src/data/clients.ts` lists the nine clients from the current site as text.
Nothing is claimed about them because the old site published no descriptions,
links or case studies. The original logo files are still on
`markware.gr/v2/logo/` if higher-resolution, transparent versions turn up later;
note that `logo-comvest.jpg` is opaque and will show a white box on any tinted
surface.

## Deploying to Cloudflare Workers

`wrangler.jsonc` attaches the site to **markware.io** and **www.markware.io**.
The Astro build lands in `dist/`; the Worker only handles `/api/contact`.

```bash
npx wrangler login   # once
npm run deploy       # astro build && wrangler deploy
```

The zone `markware.io` must already sit on the same Cloudflare account. The
first deploy creates the DNS records for those custom domains.

### Contact form

The form posts to `/api/contact` (`worker/contact.ts`), which checks a honeypot
field, how fast the form was submitted, field shape, and Turnstile, then sends
the enquiry. It works with JavaScript disabled: it posts normally and redirects
to `/thank-you`. With JavaScript it validates inline and submits in the
background.

Email sending is not onboarded yet. Until then the endpoint tells people to
email `contact@markware.io` directly, rather than silently dropping the
enquiry. When you are ready:

1. **Onboard the sending domain**

   ```bash
   npx wrangler email sending enable markware.io
   ```

2. **Bind email** in `wrangler.jsonc`:

   ```jsonc
   { "send_email": [{ "name": "EMAIL" }] }
   ```

3. **Variables.** `CONTACT_TO` and `CONTACT_FROM` are already set in
   `wrangler.jsonc`. Turnstile is optional:

   | Name | Kind | Value |
   | --- | --- | --- |
   | `CONTACT_TO` | plaintext | `contact@markware.io` |
   | `CONTACT_FROM` | plaintext | a sender on the onboarded domain |
   | `TURNSTILE_SECRET_KEY` | secret | `npx wrangler secret put TURNSTILE_SECRET_KEY` |
   | `PUBLIC_TURNSTILE_SITE_KEY` | build variable | Turnstile site key |

Turnstile is optional. With no site key the widget is not rendered and the
server skips that check; the honeypot and timing checks still apply. Add it
before launch.

## Addresses

Both live in `src/data/site.ts`:

| Where | Address |
| --- | --- |
| Contact page, CTA band, `CONTACT_TO` | `contact@markware.io` |
| Footer, Organization schema | `info@markware.io` |

The CTA band is an enquiry prompt rather than general contact, so it uses
`contact@`. Swap `site.contactEmail` for `site.email` in `CtaBand.astro` if you
would rather it pointed at `info@`.

## Before launch

- [ ] Provision Turnstile and set both keys.
- [ ] Decide whether the coded panels stay or real screenshots go in. Dropping a
      `coverImage` into any entry replaces its panel with no component change.
- [ ] Check the per-service `technologies` lists in `src/data/services.ts`.
      Language names were removed on purpose; the frameworks and platforms that
      remain are what a client sees.
- [ ] Decide whether to reinstate the "one year of support included" commitment
      from the old site. It was scoped to WordPress builds there, so it was left
      out rather than broadened.
