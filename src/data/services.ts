import type { ACCENTS } from '~/content.config';

export type ServiceArea = {
  id: string;
  /** No `number` field: it is derived from position, so removing an area
      cannot leave a gap in the sequence. */
  title: string;
  /** Compact form for the hero strip, where the full title is too long. */
  shortLabel: string;
  /** Accent from the capability palette. */
  accent: (typeof ACCENTS)[number];
  /** One line, used on the homepage capability index. */
  summary: string;
  /** Optional credential or partnership worth stating outright. */
  note?: string;
  /** The business problem this area exists to solve. */
  problem: string;
  /** What Markware can build. */
  build: readonly string[];
  /** Concrete examples, written as things rather than categories. */
  examples: readonly string[];
  technologies: readonly string[];
  /**
   * Slugs of shipped projects that evidence this area. Kept as curation, but
   * not currently rendered: the per-block "we have shipped this" line was
   * removed because the work slider on the same page already shows them.
   */
  evidence?: readonly string[];
};

export const serviceAreas: readonly ServiceArea[] = [
  {
    id: 'web',
    title: 'Websites & eCommerce',
    shortLabel: 'Web & eCommerce',
    accent: 'web',
    summary: 'Sites and stores that load fast, read well and stay easy to run.',
    problem:
      'A website gets judged on how it looks and then lived with for five years. What decides whether it was a good decision is duller than the design: how quickly it loads on a phone, whether the people running it can change a page without filing a ticket, and whether it can still be extended when the business changes shape.',
    build: [
      'Corporate and professional websites',
      'Landing pages and campaign sites',
      'WordPress development and custom plugins',
      'WooCommerce and eCommerce builds',
      'Shopify stores, themes and custom apps',
      'Custom frontend development',
      'Redesigns and replatforming',
      'Performance work on existing sites',
      'SEO-ready builds',
      'Maintenance and support',
    ],
    examples: [
      'A company site rebuilt so editors can publish without a developer',
      'A store moved off a template theme because checkout was losing people',
      'An existing site cut from an eight-second load to under two',
    ],
    technologies: [
      'Astro',
      'Next.js',
      'React',
      'Tailwind CSS',
      'WordPress',
      'WooCommerce',
      'Shopify',
      'Cloudflare',
    ],
  },

  {
    id: 'software',
    title: 'Custom Software',
    shortLabel: 'Software',
    accent: 'software',
    summary: 'Platforms and applications built around how your business actually works.',
    problem:
      'Off-the-shelf software fits most of a business most of the time. The gap is usually the part that makes the money: the process nobody else runs quite the same way. That gap gets filled with spreadsheets, a shared inbox and one person who remembers how it works. It holds until that person is on holiday.',
    build: [
      'Custom web applications',
      'SaaS platforms',
      'Internal business applications',
      'Customer portals',
      'Dashboards and reporting',
      'Administration systems',
      'APIs',
      'Third-party integrations',
      'Data platforms',
      'Interactive applications',
    ],
    examples: [
      'A portal that lets customers do what they currently email you to do',
      'An internal tool replacing the spreadsheet the whole team edits at once',
      'A subscription product with billing, accounts and permissions',
    ],
    technologies: ['FastAPI', 'Django', 'Node.js', 'React', 'PostgreSQL'],
    evidence: ['versioncontrol', 'plugandplay'],
  },

  {
    id: 'ai',
    title: 'AI Solutions',
    shortLabel: 'AI',
    accent: 'ai',
    summary: 'Assistants and agents that work from your data and your systems.',
    problem:
      'Most AI projects stall somewhere after the demo. The model answers beautifully in a meeting, then invents a returns policy in front of a customer. What makes it useful in production is narrow and unglamorous: ground it in material the business controls, cite where each answer came from, and let it say when it does not know.',
    build: [
      'AI-powered applications',
      'AI assistants',
      'AI agents',
      'Knowledge-base assistants',
      'RAG applications',
      'Document intelligence',
      'Natural-language interfaces',
      'AI search',
      'AI-powered workflows',
      'LLM and AI integrations',
      'Custom AI tools',
    ],
    examples: [
      'An assistant that answers from your documents and shows the page it used',
      'A system that reads a long collection of documents and pulls out structured facts',
      'An agent that carries out steps across the systems you already run',
      'A natural-language interface over software your team already uses',
      'AI added into an application you already have, rather than a new one',
    ],
    technologies: ['OpenAI', 'RAG', 'DeepSeek', 'AWS Bedrock', 'PGVector', 'LangChain'],
    evidence: ['plugandplay', 'funded'],
  },

  {
    id: 'automation',
    title: 'Automation & Integrations',
    shortLabel: 'Automation',
    accent: 'automation',
    summary: 'Connect the systems you already use and automate the work between them.',
    problem:
      'Every business has work that consists of moving the same information from one system into another. It is the first thing dropped when the week gets busy, it is where the errors come from, and it is almost always the easiest thing to hand over to software.',
    build: [
      'Business process automation',
      'AI workflows',
      'API integrations',
      'CRM integrations',
      'ERP integrations',
      'Data synchronisation',
      'Notifications and alerting',
      'Scheduled workflows',
      'Internal operations automation',
      'Third-party service integrations',
      'Custom integrations',
    ],
    examples: [
      'Orders flowing into the accounting system without anyone retyping them',
      'A nightly job that reconciles two systems and reports what did not match',
      'Alerts that reach the right person instead of a shared inbox',
    ],
    technologies: ['Node.js', 'REST and webhooks', 'AWS', 'Cloudflare Workers'],
    evidence: ['funded'],
  },

  {
    id: 'geo',
    title: 'Maps & Geospatial',
    shortLabel: 'Maps',
    accent: 'spark',
    summary: 'Applications built on maps, location and geographic data.',
    problem:
      'Location data is easy to collect and awkward to use. It usually ends up as a spreadsheet of addresses and a shared map somebody updates by hand, which answers none of the questions worth asking: which vehicle is nearest, which sites fall inside this boundary, where the coverage actually stops.',
    note: 'We are certified Google Maps developers and resellers, and work with DoIt Greece on Google Maps and Google products.',
    build: [
      'Google Maps development',
      'Asset and fleet tracking',
      'Store, branch and service-area locators',
      'Interactive map interfaces',
      'Spatial queries and analysis',
      'Geographic data pipelines',
      'Route and coverage visualisation',
      'Custom map styling',
      'Google Maps added to applications you already run',
      'Google Maps licensing and reselling',
    ],
    examples: [
      'An asset tracking view that shows where the fleet actually is',
      'A locator that answers which branch is nearest, rather than listing all of them',
      'Google Maps built into an in-house application that already exists',
    ],
    technologies: [
      'Google Maps Platform',
      'Leaflet',
      'PostGIS',
      'PostgreSQL',
      'GeoJSON',
      'React',
      'Next.js',
    ],
    evidence: ['geomix'],
  },

  {
    id: 'mobile',
    title: 'Mobile Apps',
    shortLabel: 'Mobile',
    accent: 'mobile',
    summary: 'Apps for Android and iOS, and games when the idea calls for one.',
    problem:
      'A mobile app is a bigger commitment than a website: two platforms, two review queues and a release cycle you do not entirely control. It earns that when the phone is genuinely the right place for the work, on site, standing up, or with no signal. When a good mobile website would do the same job, we will say so.',
    build: [
      'Android applications',
      'iOS applications',
      'Cross-platform applications',
      'Internal and field-work apps',
      'Customer-facing apps',
      'Progressive web apps',
      'Offline-capable apps',
      'Push notifications',
      'Games',
      'App Store and Play Store release',
    ],
    examples: [
      'A field tool that keeps working where there is no signal',
      'An in-house app that replaces a clipboard and an end-of-day spreadsheet',
      'A game that runs in a browser tab and installs to a home screen',
    ],
    technologies: ['Android', 'iOS', 'PWA', 'Three.js', 'WebGL'],
    evidence: ['fire'],
  },
];

/** Discover → Design → Build → Deploy → Improve */
export const lifecycle = [
  {
    step: 'Discover',
    body: 'Understand the problem before choosing the technology. Sometimes the answer is smaller than expected.',
  },
  {
    step: 'Design',
    body: 'Turn requirements into interfaces and workflows people can use without being trained.',
  },
  {
    step: 'Build',
    body: 'Develop the frontend, the backend and the integrations between them.',
  },
  {
    step: 'Deploy',
    body: 'Cloud infrastructure, security and the release process that puts it in production.',
  },
  {
    step: 'Improve',
    body: 'Measurement, support, optimisation and the next set of features.',
  },
] as const;

/** Concrete advantages, not adjectives. */
export const differentiators = [
  {
    title: 'One team from interface to infrastructure',
    body: 'The same people design the product, build the application and set up the systems it runs on. Nothing gets lost in a handover between three suppliers.',
  },
  {
    title: 'Technology follows the problem',
    body: 'We pick tools for what the product needs. A brochure site does not need a database, and a data platform does not need a page builder.',
  },
  {
    title: 'Built for the real world',
    body: 'Performance, security, maintenance and the next round of changes are decisions made at the start, not repairs made later.',
  },
  {
    title: 'Direct collaboration',
    body: 'You talk to the people designing and building the thing. There is no account layer in between translating what you meant.',
  },
] as const;
