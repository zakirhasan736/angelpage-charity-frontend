import type { MetadataRoute } from 'next';
import { campaignEntries, staticPageEntries } from '@/lib/sitemapCatalog';

export const revalidate = 3600;

/** Hubs, info pages and seasonal shops. /sitemap-pages/sitemap/0.xml */
export async function generateSitemaps() {
  return [{ id: 0 }];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [...staticPageEntries(), ...(await campaignEntries().catch(() => []))];
}
