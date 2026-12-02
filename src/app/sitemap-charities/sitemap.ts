import type { MetadataRoute } from 'next';
import { charityChunkEntries, charitySitemapCount } from '@/lib/sitemapCatalog';

export const revalidate = 3600;

/** One URL per charity (storefront first). /sitemap-charities/sitemap/<n>.xml */
export async function generateSitemaps() {
  const count = await charitySitemapCount();
  return Array.from({ length: count }, (_, id) => ({ id }));
}

export default async function sitemap(props: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const id = Number(await props.id) || 0;
  return charityChunkEntries(id);
}
