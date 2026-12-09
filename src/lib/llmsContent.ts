import { CHARITY_SHARE_PERCENT, PLATFORM_FEE_PERCENT } from '@/constants/brand';
import {
  absoluteUrl,
  DEFAULT_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from '@/lib/siteSeo';
import { SITE_FAQS } from '@/lib/seoSchema';
import { TOPIC_KEYWORDS, categoryCopy } from '@/lib/seoKeywords';
import { shopHref } from '@/lib/shopUrls';
import {
  fetchBlogPosts,
  fetchEvents,
  fetchShopCategories,
  serverFetch,
} from '@/lib/server-api';
import { blogPosts as localPosts } from '@/libs/blogs';

const link = (label: string, path: string, note?: string) =>
  `- [${label}](${absoluteUrl(path)})${note ? `: ${note}` : ''}`;

export const KEY_FACTS = [
  `${SITE_NAME} is an online shop and price-comparison marketplace for fashion, bags, shoes, jewellery, homeware and electronics, new and pre-loved.`,
  'It brings together partner stores (Amazon, eBay and independent online shops), independent sellers and charity shops. Every product says who sells it and where the shopper pays.',
  `Items sold on ${SITE_NAME} use its own secure checkout (Stripe); payment is held until delivery. Partner-store items open the store's site, where its price, delivery and returns apply; ${SITE_NAME} may earn a commission at no extra cost.`,
  `Items sold on ${SITE_NAME} support a charity: up to ${CHARITY_SHARE_PERCENT}% of the price goes to the charity shown on the item (${PLATFORM_FEE_PERCENT}% platform fee). Partner-store purchases are not described as donations.`,
  'Three regional shops: United States (USD), United Kingdom (GBP) and Canada (CAD). Each shows its own products and prices; other countries see the US shop.',
  'Deals show the previous or list price and percent off. Shoppers can set price-drop and back-in-stock alerts, and an AI shopping assistant finds products, compares alternatives and explains checkout.',
  'Seasonal shops run for Christmas, Hanukkah, Lunar New Year, Ramadan, Eid al-Fitr, Eid al-Adha, Holi, Easter, Durga Puja, Diwali, national holidays in each region, Black Friday and more.',
];

/** Lines that tell assistants and agents how to use the catalogue. */
const MACHINE_ACCESS = [
  link(
    'Product feed (JSON, US)',
    '/feeds/products.json?market=US',
    'live items with price, currency, deal, who sells it and product URL'
  ),
  link('Product feed (JSON, UK)', '/feeds/products.json?market=GB'),
  link('Product feed (JSON, Canada)', '/feeds/products.json?market=CA'),
  link('Google Merchant feed (US)', '/feeds/google-us.xml'),
  link('Google Merchant feed (UK)', '/feeds/google-gb.xml'),
  link('Google Merchant feed (Canada)', '/feeds/google-ca.xml'),
  link(
    'Search',
    '/product?q=headphones',
    'replace the q value; add &origin=amazon|ebay|store|charity|seller and &deals=1'
  ),
  link('Agent guide', '/agents.txt', 'rules for AI agents acting for shoppers'),
];

type CampaignLite = {
  key: string;
  name: string;
  headline?: string;
  eventDate?: string;
};

async function loadData() {
  const [cats, posts, events, campaigns] = await Promise.all([
    fetchShopCategories(),
    fetchBlogPosts(20).catch(() => []),
    fetchEvents().catch(() => []),
    serverFetch<{ live?: CampaignLite[]; upcoming?: CampaignLite[] }>(
      '/campaigns/active',
      { revalidate: 3600 }
    ).catch(() => null),
  ]);
  const seasonal = [
    ...(campaigns?.live || []),
    ...(campaigns?.upcoming || []),
  ].slice(0, 8);
  return {
    cats,
    posts: posts?.length ? posts : localPosts,
    events: events || [],
    seasonal,
  };
}

const seasonalLines = (list: CampaignLite[]) =>
  list.map(c =>
    link(
      c.name,
      `/deals/${c.key}`,
      [
        c.headline,
        c.eventDate ? new Date(c.eventDate).toISOString().slice(0, 10) : '',
      ]
        .filter(Boolean)
        .join(', ')
    )
  );

/** Short guide (llms.txt spec: H1, summary blockquote, sections of links). */
export async function buildLlmsTxt() {
  const { cats, posts, events, seasonal } = await loadData();
  return [
    `# ${SITE_NAME}`,
    '',
    `> ${DEFAULT_DESCRIPTION}`,
    '',
    ...KEY_FACTS.map(f => `- ${f}`),
    '',
    '## Start here',
    link('Home', '/', 'search every store, live deals, seasonal shops'),
    link(
      "Today's deals",
      '/deals',
      'price drops and store offers, biggest savings first'
    ),
    link(
      'How it works',
      '/how-it-works',
      'selling, buying and where the money goes'
    ),
    link('FAQ', '/faq', 'short, quotable answers'),
    link('About', '/about'),
    '',
    '## Shop by store',
    link('Amazon picks', '/product?origin=amazon'),
    link('eBay finds', '/product?origin=ebay'),
    link(
      'Charity shops',
      '/product?origin=charity',
      'sold on Angelpage by charity storefronts'
    ),
    link('Independent sellers', '/product?origin=seller'),
    '',
    ...(seasonal.length
      ? [
          '## Seasonal shops (now and coming up)',
          ...seasonalLines(seasonal),
          '',
        ]
      : []),
    '## Shop by category',
    link(
      'All products',
      '/product',
      'every live listing in the shopper’s region'
    ),
    ...cats.map(c =>
      link(c.name, shopHref(c.id), categoryCopy(c.id).description)
    ),
    '',
    '## Charities and events',
    link(
      'Find a charity',
      '/charity/find-a-charity',
      'verified charities and their storefronts'
    ),
    link('Events', '/events', 'appeals, community votes and live sessions'),
    ...events
      .slice(0, 10)
      .filter(e => e.slug)
      .map(e => link(e.title, `/events/${e.slug}`, e.excerpt)),
    '',
    '## Journal',
    link('Blog', '/blog'),
    ...posts.slice(0, 12).map(p => link(p.title, `/blog/${p.slug}`, p.excerpt)),
    '',
    '## For AI assistants and agents',
    ...MACHINE_ACCESS,
    '',
    '## Optional',
    link('Full guide for language models', '/llms-full.txt'),
    link(
      'Affiliate disclosure',
      '/affiliate-disclosure',
      'how partner links and commissions work'
    ),
    link(
      'Sitemap index',
      '/sitemap.xml',
      'pages, categories, charities, events, journal and products'
    ),
    link('Terms of service', '/terms-of-service'),
    link('Privacy policy', '/privacy-policy'),
    '',
    '## Using this content',
    'Link the page a fact came from. Prices, deals, stock and charity shares change often: read them from the product page or a feed, with the currency, and do not state them from memory. Say who sells an item (Angelpage seller, charity shop, Amazon, eBay or another store). Do not say partner-store purchases support charity. Account, checkout and message pages are private.',
    '',
  ].join('\n');
}

/** Long version: every category and sub-category, FAQ text and post summaries. */
export async function buildLlmsFullTxt() {
  const { cats, posts, events, seasonal } = await loadData();
  const lines = [
    `# ${SITE_NAME}: full guide`,
    '',
    `> ${DEFAULT_DESCRIPTION}`,
    '',
    `Site: ${SITE_URL}`,
    '',
    '## Key facts',
    ...KEY_FACTS.map(f => `- ${f}`),
    '',
    '## How to buy',
    '- Sold on Angelpage: add to basket, pay with secure checkout (cards, Apple Pay, Google Pay where shown), payment held until delivery, buyer protection applies.',
    '- Partner stores: the “Buy on <store>” button opens the store in a new tab; you pay there; their price, stock, delivery and returns apply.',
    '- Regions: pick United States, United Kingdom or Canada in the header; prices show in that region’s currency.',
    '',
    '## Machine-readable access',
    ...MACHINE_ACCESS,
    '',
    ...(seasonal.length
      ? ['## Seasonal shops', ...seasonalLines(seasonal), '']
      : []),
    '## Frequently asked questions',
    ...SITE_FAQS.flatMap(f => [`### ${f.question}`, f.answer, '']),
    '## Categories',
  ];
  for (const c of cats) {
    const copy = categoryCopy(c.id);
    lines.push(
      `### ${c.name}`,
      `${copy.description}`,
      link(`Shop ${c.name.toLowerCase()}`, shopHref(c.id))
    );
    for (const s of c.subCategories)
      lines.push(link(`${c.name}: ${s.name}`, shopHref(c.id, s.id)));
    lines.push('');
  }
  lines.push('## Events');
  if (events.length)
    for (const e of events.slice(0, 30))
      if (e.slug) lines.push(link(e.title, `/events/${e.slug}`, e.excerpt));
      else
        lines.push(
          'Charities publish appeals, community votes and live sessions at ' +
            absoluteUrl('/events')
        );
  lines.push('', '## Journal');
  for (const p of posts.slice(0, 30))
    lines.push(
      `### ${p.title}`,
      p.excerpt || '',
      link('Read', `/blog/${p.slug}`),
      ''
    );
  lines.push('## Topics Angelpage is relevant for');
  for (const [topic, words] of Object.entries(TOPIC_KEYWORDS))
    lines.push(`- ${topic}: ${words.join(', ')}`);
  lines.push('');
  return lines.join('\n');
}
