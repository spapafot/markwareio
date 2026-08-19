import type { APIRoute } from 'astro';
import { site } from '~/data/site';

export const GET: APIRoute = ({ site: configured }) => {
  const origin = (configured ?? new URL(site.url)).origin;

  const body = [
    'User-agent: *',
    'Allow: /',
    '',
    '# Form endpoint, not a page.',
    'Disallow: /api/',
    '',
    `Sitemap: ${origin}/sitemap-index.xml`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
};
