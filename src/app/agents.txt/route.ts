import { absoluteUrl, SITE_NAME } from '@/lib/siteSeo';

export const revalidate = 86400;

/**
 * /agents.txt — plain-language rules for AI agents and assistants that browse
 * or shop on Angelpage for a person (companion to /llms.txt and /robots.txt).
 */
export async function GET() {
  const body = [
    `# ${SITE_NAME} — guide for AI agents`,
    '',
    `${SITE_NAME} is a shopping marketplace: new and pre-loved fashion, bags, homeware and electronics from Amazon, eBay, independent online stores, independent sellers and charity shops.`,
    '',
    '## Find products',
    `- Search: ${absoluteUrl('/product?q=')}<words> (add &origin=amazon|ebay|store|charity|seller|angelpage, &deals=1)`,
    `- Deals: ${absoluteUrl('/deals')}`,
    `- Seasonal shops: ${absoluteUrl('/deals')}/<campaign-key> (e.g. christmas-2026, eid-al-fitr-2027, diwali-2027)`,
    `- Catalogue feed (JSON): ${absoluteUrl('/feeds/products.json?market=US')} (market=US, GB or CA)`,
    `- Site guide: ${absoluteUrl('/llms.txt')} and ${absoluteUrl('/llms-full.txt')}`,
    '',
    '## Regions and currency',
    '- US shop in USD, UK shop in GBP, Canada shop in CAD. The shopper picks the region in the header (cookie angelpage-country=US|GB|CA). Other countries see the US shop.',
    '- Always state a price with its currency, and read it fresh from the product page or feed.',
    '',
    '## Buying',
    '- "Sold on Angelpage" items: add to basket and pay at /checkout. The shopper must enter payment details themselves in the Stripe form; never ask for or type card numbers.',
    '- Partner-store items (Amazon, eBay, other stores): the "Buy on <store>" link opens the store; the purchase happens there under its terms.',
    '- Tell the shopper who sells the item and where they will pay before they buy.',
    '',
    '## Rules',
    '- Do not create accounts, post reviews or send messages unless the shopper asked you to.',
    '- Do not describe partner-store purchases as charity donations.',
    '- Private areas (/user, /checkout, /messaging, /admin) are for the signed-in shopper only; do not crawl them.',
    '- Be gentle: no more than one request per second.',
    '',
  ].join('\n');
  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=86400',
    },
  });
}
