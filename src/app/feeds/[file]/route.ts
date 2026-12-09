import { FEED_MARKETS, googleMerchantXml, loadFeed } from '@/lib/productFeed';

export const revalidate = 900;

/** /feeds/google-us.xml, /feeds/google-gb.xml, /feeds/google-ca.xml — Google Merchant Center feeds. */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ file: string }> }
) {
  const { file } = await params;
  const m = /^google-(us|gb|uk|ca)\.xml$/.exec(file || '');
  if (!m) return new Response('Not found', { status: 404 });
  const market = FEED_MARKETS[m[1] as keyof typeof FEED_MARKETS];
  const xml = googleMerchantXml(await loadFeed(market), market);
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600',
    },
  });
}
