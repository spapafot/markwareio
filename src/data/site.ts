/**
 * Single source of truth for site-wide identity, contact details and navigation.
 *
 * The current markware.gr site publishes no email address, phone number or
 * postal address, only two social profiles. The addresses below were supplied
 * directly.
 */

export const site = {
  name: 'Markware',
  legalName: 'Markware',
  domain: 'markware.io',
  url: 'https://markware.io',

  tagline: 'We design and build digital products, platforms and systems.',

  description:
    'Markware is a digital product and technology studio. We build websites, custom software, cloud applications, AI systems and automation, from the first conversation through to production and support.',

  /** Verified from markware.gr/v2 */
  social: {
    twitter: 'https://twitter.com/markwaregr',
    facebook: 'https://www.facebook.com/markwaregr/',
  },
  twitterHandle: '@markwaregr',

  /** General address: footer, CTA band, Organization schema. */
  email: 'info@markware.io',

  /** Project enquiries: the contact page and the form's delivery address. */
  contactEmail: 'contact@markware.io',
} as const;

export type NavItem = {
  label: string;
  href: string;
};

/**
 * Contact is deliberately absent: the amber "Get a quote" button in the header
 * already points there, and a text link beside it was the same destination
 * twice.
 */
export const primaryNav: readonly NavItem[] = [
  { label: 'Services', href: '/#services' },
  { label: 'Trusted by', href: '/#work' },
];

/**
 * Only the studio links live here. The footer's "What we build" column is
 * derived from `serviceAreas` in Footer.astro, so it cannot fall out of step
 * with the services page.
 */
export const footerNav: readonly { title: string; items: readonly NavItem[] }[] = [
  {
    title: 'Studio',
    items: [
      { label: 'Services', href: '/#services' },
      { label: 'Trusted by', href: '/#work' },
      { label: 'Get a quote', href: '/contact' },
    ],
  },
];
