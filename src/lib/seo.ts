import { site } from '~/data/site';

/** Absolute URL for a site-relative path. */
export function absolute(path: string, base: string | URL = site.url): string {
  return new URL(path, base).toString();
}

/**
 * Canonical URL without a trailing slash (matching `trailingSlash: 'never'`),
 * so canonical tags, OG URLs and sitemap entries never disagree.
 */
export function canonical(pathname: string, base: string | URL = site.url): string {
  const url = new URL(pathname, base);
  url.search = '';
  url.hash = '';
  if (url.pathname !== '/' && url.pathname.endsWith('/')) {
    url.pathname = url.pathname.replace(/\/+$/, '');
  }
  return url.toString();
}

/** Path of the build-time generated OG image for a given page path. */
export function ogImagePath(pathname: string): string {
  const clean = pathname.replace(/^\/+|\/+$/g, '');
  return clean === '' ? '/og/index.png' : `/og/${clean}.png`;
}

type Thing = Record<string, unknown>;

const organizationId = `${site.url}/#organization`;
const websiteId = `${site.url}/#website`;

export function organizationSchema(): Thing {
  return {
    '@type': 'Organization',
    '@id': organizationId,
    name: site.name,
    legalName: site.legalName,
    url: site.url,
    description: site.description,
    logo: {
      '@type': 'ImageObject',
      url: absolute('/brand/markware-mark.png'),
      width: 512,
      height: 512,
    },
    sameAs: [site.social.twitter, site.social.facebook],
    email: site.email,
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'sales',
        email: site.contactEmail,
        url: absolute('/contact'),
        availableLanguage: ['en', 'el'],
      },
      {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        email: site.email,
        availableLanguage: ['en', 'el'],
      },
    ],
  };
}

export function websiteSchema(): Thing {
  return {
    '@type': 'WebSite',
    '@id': websiteId,
    url: site.url,
    name: site.name,
    description: site.description,
    publisher: { '@id': organizationId },
    inLanguage: 'en',
  };
}

export function breadcrumbSchema(trail: readonly { name: string; href: string }[]): Thing {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absolute(crumb.href),
    })),
  };
}

export function serviceSchema(input: {
  name: string;
  description: string;
  href: string;
  offerings: readonly string[];
}): Thing {
  return {
    '@type': 'Service',
    name: input.name,
    description: input.description,
    url: absolute(input.href),
    provider: { '@id': organizationId },
    serviceType: input.name,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: input.name,
      itemListElement: input.offerings.map((offering) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: offering },
      })),
    },
  };
}

/** Wraps one or more schema nodes into a single @graph document. */
export function jsonLdGraph(nodes: readonly Thing[]): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': nodes,
  });
}
