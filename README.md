# markware.io

The Markware website: a digital product and technology studio built with Astro,
TypeScript and Tailwind. It produces static HTML and uses a Cloudflare Worker
only for the contact endpoint.

## Requirements

Node 20 or newer.

```bash
npm install
npm run dev        # http://localhost:4321
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Astro development server |
| `npm run build` | Build the static site into `dist/` |
| `npm run preview` | Serve the built output locally |
| `npm run check` | Run Astro and TypeScript diagnostics |
| `npm run audit` | Audit the generated site in `dist/` |
| `npm run verify` | Run check, build and audit |
| `npm run deploy` | Build and deploy the site and Worker to Cloudflare |
| `npm run types` | Regenerate Worker `Env` types from `wrangler.jsonc` |
| `npm run icons` | Regenerate favicons from `public/favicon.svg` |
| `node scripts/extract-greece.mjs` | Rebuild the simplified Greece map data |

The audit checks internal links, document metadata, heading structure, image alt
text, anchor targets, JSON-LD, generated OG images, scoped CSS reachability and
WCAG AA colour contrast.

## Site map

The homepage contains the complete studio presentation:

```text
/
  Hero — “We build digital products that work.”
  #services — six full-depth service areas
  #work — “Trusted by” strip with twelve client and product logos
  From idea to production
  The tools we reach for
  Why Markware
  Get a quote

/contact        project enquiry form
/thank-you      non-JavaScript form confirmation
/404            fallback page
```

`public/_redirects` sends the retired `/services`, `/about`, `/work` and
`/work/*` routes back to `/`. Cloudflare applies these redirects; `astro
preview` does not.

The header intentionally contains only the Markware logo and “Get a quote”
button. The hero capability strip and the footer’s “What we build” links provide
direct anchors to individual service sections.

## Structure

```text
src/
  components/
    layout/      BaseHead, Section, PageHeader, Footer
    navigation/  simplified sticky Header
    sections/    homepage sections, including ClientStrip
    services/    ServiceBlock
    ui/          Button, Logo, Arrow
  data/          site, services, technologies, clients, greece-map
  layouts/       BaseLayout
  pages/         index, contact, thank-you, 404, robots.txt, og/
  styles/        global.css
worker/          Cloudflare Worker and contact handler
public/logos/    Trusted by logo assets
public/_redirects
scripts/         audit, icon generation and Greece map extraction
```

The repository still contains the previous project-card content and surface
components under `src/content/work/` and `src/components/work/`. They are not
imported by the homepage and are not part of the generated portfolio section.

## Content data

### Services and technologies

`src/data/services.ts` is the source of truth for the six service sections:

1. Websites & eCommerce
2. Custom Software
3. AI Solutions
4. Automation & Integrations
5. Maps & Geospatial
6. Mobile Apps

Each entry owns its copy, examples and visible technology list. The current AI
stack includes OpenAI, RAG, DeepSeek, AWS Bedrock, PGVector and LangChain. The
geospatial stack includes Google Maps Platform, Leaflet, PostGIS, PostgreSQL,
GeoJSON, React and Next.js.

`src/data/technologies.ts` drives the separate grouped “tools we reach for”
section.

### Trusted by

`src/data/clients.ts` drives the dark logo strip. It currently contains twelve
marks, including Trilateral Research, Plug & Play, Funded and the nine clients
carried over from the previous Markware site. Assets live in
`public/logos/` and are normalized by `ClientStrip.astro` across three, five and
seven-column layouts.

The source artwork varies in format and proportion. Dark logos use a monochrome
treatment on the ink surface; small symbol-based brands pair their mark with a
text wordmark.

## Design system

`src/styles/global.css` contains the shared tokens.

Sections declare `data-surface="paper | warm | ink | amber"`. Components then
resolve `--surface`, `--surface-fg`, `--surface-muted`, `--surface-line`,
`--surface-control` and the accent variables against that surface.

`--surface-line` is for decorative hairlines. `--surface-control` is reserved
for interactive boundaries and maintains the required contrast against its
surface.

Typography uses self-hosted Quicksand for display, Inter for body copy and
JetBrains Mono for technical labels. The fluid scale is defined through the
`--text-*` tokens.

The hero uses CSS masks and a small pointer-position script rather than canvas.
Section entrances use view timelines, and `prefers-reduced-motion` disables the
decorative motion.

## Contact form

The form posts to `/api/contact`, handled by `worker/contact.ts`. The Worker
checks:

- a honeypot field;
- minimum completion time;
- field lengths and email shape;
- the Turnstile token. This check fails closed: without `TURNSTILE_SECRET_KEY`
  the Worker rejects every submission instead of skipping it.

The form validates inline and submits with `fetch`. Turnstile needs JavaScript,
so visitors without it are pointed to the contact email.

Email sending is not onboarded yet. Until an `EMAIL` binding exists, the Worker
returns a clear error and directs visitors to `contact@markware.io` rather than
silently dropping enquiries.

To enable it:

```bash
npx wrangler email sending enable markware.io
```

Then add the binding to `wrangler.jsonc`:

```jsonc
{ "send_email": [{ "name": "EMAIL" }] }
```

`CONTACT_TO` and `CONTACT_FROM` are already declared as plaintext Worker
variables.

## Turnstile keys

Turnstile uses two different credentials:

| Variable | Exposure | Location |
| --- | --- | --- |
| `PUBLIC_TURNSTILE_SITE_KEY` | Public by design; inlined into the contact page | `.env` locally and the build environment in production |
| `TURNSTILE_SECRET_KEY` | Private; Worker-only Siteverify credential | `.dev.vars` locally and an encrypted Worker secret in production |

Both `.env` and `.dev.vars` are git-ignored. The public site key appears in
`dist/`; the secret must never appear there or in client-side code.

`.dev.vars` is local-only and is not uploaded by `wrangler deploy`. After the
first Worker deployment, set the production secret through Wrangler’s secure
prompt:

```bash
npm exec -- wrangler secret put TURNSTILE_SECRET_KEY
npm exec -- wrangler secret list
```

`secret list` returns names and binding types, never secret values. The contact
handler rejects every submission while the Worker secret is absent, so set it
before deploying.

For local development without the real keys, use Cloudflare's test pair, which
always passes: site key `1x00000000000000000000AA` and secret
`1x0000000000000000000000000000000AA`.

## Deploying to Cloudflare Workers

`wrangler.jsonc` attaches the site to `markware.io` and `www.markware.io`.
Static assets come from `dist/`; only `/api/*` runs through the Worker first.

```bash
npx wrangler login
npm run deploy
npm exec -- wrangler secret put TURNSTILE_SECRET_KEY
```

The zone must be present in the Cloudflare account configured in
`wrangler.jsonc`. Confirm the production secret after deployment with `wrangler
secret list`.

## Addresses

Both addresses are defined in `src/data/site.ts`:

| Usage | Address |
| --- | --- |
| Project enquiries, CTA and `CONTACT_TO` | `contact@markware.io` |
| Footer and Organization schema | `info@markware.io` |

## Before launch

- [ ] Deploy the `markware-io` Worker to the configured Cloudflare account.
- [ ] Set and confirm the production `TURNSTILE_SECRET_KEY` binding.
- [ ] Enable Cloudflare Email Sending and add the `EMAIL` binding.
- [ ] Submit a real contact enquiry and confirm Turnstile rejection and success paths.
- [ ] Run `npm run verify`.
