import { loadFeed, productUrl } from '@/lib/productFeed';

export const revalidate = 900;

/**
 * /feeds/products.json?market=US|GB|CA — the live catalogue for AI assistants,
 * agents and comparison sites: price + currency, deal, who sells it, where to buy.
 */
export async function GET(req: Request) {
  const m = new URL(req.url).searchParams.get('market')?.toUpperCase();
  const market = m === 'GB' || m === 'UK' ? 'GB' : m === 'CA' ? 'CA' : 'US';
  const items = await loadFeed(market);
  const body = {
    site: 'Angelpage',
    market,
    currency: market === 'GB' ? 'GBP' : market === 'CA' ? 'CAD' : 'USD',
    generatedAt: new Date().toISOString(),
    notes:
      'Prices change often; link the product URL. "soldBy" says who sells each item. Partner-store items (Amazon, eBay, other stores) are bought on the store’s site via buyUrl.',
    count: items.length,
    items: items.map(i => ({
      id: i.id,
      title: i.title,
      url: productUrl(i),
      price: i.price,
      currency: i.currency,
      wasPrice: i.deal?.wasPrice ?? null,
      percentOff: i.deal?.percentOff ?? null,
      soldBy: i.origin?.label,
      sourceType: i.origin?.type,
      buyOn: i.origin?.partner ? i.origin.label : 'Angelpage',
      buyUrl: i.origin?.partner ? i.outboundUrl : productUrl(i),
      brand: i.brand || null,
      condition: i.condition || null,
      category: [i.category, i.subcategory].filter(Boolean).join(' > ') || null,
      image: i.images[0] || null,
      updatedAt: i.updatedAt || null,
    })),
  };
  return Response.json(body, {
    headers: {
      'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
