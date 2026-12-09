import { serverFetch } from '@/lib/server-api';
import { absoluteUrl } from '@/lib/siteSeo';

export type FeedItem = {
  id: string;
  slug: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  market: string;
  deal: { wasPrice: number; percentOff: number } | null;
  images: string[];
  brand: string;
  condition: string;
  category: string;
  subcategory: string;
  color: string;
  size: string;
  origin: { type: string; label: string; partner: boolean };
  outboundUrl: string | null;
  updatedAt?: string;
};

export const FEED_MARKETS = { us: 'US', gb: 'GB', uk: 'GB', ca: 'CA' } as const;

/** Every live item of one region (paged through the API, capped at 20k). */
export async function loadFeed(market: string): Promise<FeedItem[]> {
  const out: FeedItem[] = [];
  for (let page = 1; page <= 4; page++) {
    const data = await serverFetch<{ items?: FeedItem[]; total?: number }>(
      '/products/feed',
      {
        revalidate: 900,
        params: { market, page, limit: 5000 },
      }
    );
    const items = data?.items || [];
    out.push(...items);
    if (items.length < 5000) break;
  }
  return out;
}

export const productUrl = (i: FeedItem) =>
  absoluteUrl(`/product/${i.slug || i.id}`);

const esc = (s: string) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');

const img = (u: string) => (/^https?:\/\//.test(u) ? u : absoluteUrl(u));

/**
 * Google Merchant Center RSS feed. Only items sold on Angelpage are included:
 * Merchant Center requires the checkout to be on our own site, so partner-store
 * (affiliate) items stay out of this feed.
 */
/** Shipping rates are set in Merchant Center (per region), not in the feed. */
export function googleMerchantXml(items: FeedItem[], market: string) {
  const own = items.filter(i => !i.origin?.partner && i.images.length);
  const rows = own.map(i => {
    const sale = i.deal && i.deal.wasPrice > i.price;
    const price = `${(sale ? i.deal!.wasPrice : i.price).toFixed(2)} ${i.currency}`;
    return [
      '    <item>',
      `      <g:id>${esc(i.id)}</g:id>`,
      `      <title>${esc(i.title.slice(0, 150))}</title>`,
      `      <description>${esc((i.description || i.title).slice(0, 5000))}</description>`,
      `      <link>${esc(productUrl(i))}</link>`,
      `      <g:image_link>${esc(img(i.images[0]))}</g:image_link>`,
      ...i.images
        .slice(1, 10)
        .map(
          u =>
            `      <g:additional_image_link>${esc(img(u))}</g:additional_image_link>`
        ),
      `      <g:availability>in_stock</g:availability>`,
      `      <g:price>${price}</g:price>`,
      sale
        ? `      <g:sale_price>${i.price.toFixed(2)} ${i.currency}</g:sale_price>`
        : '',
      // "New" / "New with tags" are new; "Like new" is still used
      `      <g:condition>${/^new\b/i.test(i.condition.trim()) ? 'new' : 'used'}</g:condition>`,
      i.brand && i.brand !== 'Unknown Brand'
        ? `      <g:brand>${esc(i.brand)}</g:brand>`
        : '',
      `      <g:identifier_exists>no</g:identifier_exists>`,
      i.category
        ? `      <g:product_type>${esc([i.category, i.subcategory].filter(Boolean).join(' > '))}</g:product_type>`
        : '',
      i.color ? `      <g:color>${esc(i.color)}</g:color>` : '',
      i.size ? `      <g:size>${esc(i.size)}</g:size>` : '',
      '    </item>',
    ]
      .filter(Boolean)
      .join('\n');
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    '  <channel>',
    `    <title>Angelpage ${market} products</title>`,
    `    <link>${absoluteUrl('/')}</link>`,
    '    <description>Items sold on Angelpage</description>',
    ...rows,
    '  </channel>',
    '</rss>',
  ].join('\n');
}
