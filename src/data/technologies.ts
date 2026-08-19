/**
 * Presented as grouped type rather than a logo wall. The point is to show the
 * shape of the stack, not to fill a section with vendor marks.
 */

export type TechGroup = {
  label: string;
  items: readonly string[];
};

export const techGroups: readonly TechGroup[] = [
  {
    label: 'Frontend',
    items: ['Astro', 'React', 'Next.js', 'Vue', 'Angular'],
  },
  {
    label: 'Backend',
    items: ['Node.js', 'NestJS', 'FastAPI', 'Django', 'Laravel'],
  },
  {
    label: 'eCommerce',
    items: ['WordPress', 'WooCommerce', 'Shopify'],
  },
  {
    label: 'Cloud',
    items: ['AWS', 'GCP', 'Cloudflare', 'Pressidium', 'SiteGround'],
  },
  {
    label: 'Data',
    items: ['PostgreSQL', 'MongoDB', 'Firebase', 'DynamoDB'],
  },
  {
    label: 'Maps',
    items: ['Google Maps Platform', 'PostGIS', 'Leaflet'],
  },
  {
    label: 'AI',
    items: ['OpenAI', 'RAG', 'DeepSeek', 'AWS Bedrock', 'PGVector', 'LangChain'],
  },
];
