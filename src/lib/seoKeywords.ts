/**
 * Keyword map by topic. One source for titles, descriptions, meta keywords,
 * llms.txt and category landing copy.
 *
 * The US is the first market, so US search terms ("thrift", "secondhand",
 * "donate") lead; UK/Canada terms ("charity shop", "pre-loved") follow so
 * the same page ranks in all three markets. Google ignores the keywords
 * meta tag for ranking, but Bing and AI crawlers still read it, and the
 * same phrases drive the visible copy, which is what ranks.
 */
import { categoriesData } from '@/libs/categoriesData';

export const BRAND_KEYWORDS = ['Angelpage', 'Angelpage shop', 'angelpage.shop'];

/** Head terms the whole site competes for: shopping and deals first, giving back second. */
export const CORE_KEYWORDS = [
  'compare prices online',
  'best deals today',
  'price drop alerts',
  'online shopping deals',
  'Amazon and eBay deals',
  'secondhand designer bags',
  'pre-loved clothes online',
  'refurbished electronics deals',
  'shop online and support charity',
  'online charity shop',
];

export const TOPIC_KEYWORDS = {
  home: [
    ...CORE_KEYWORDS,
    'AI shopping assistant',
    'deals USA',
    'deals UK',
    'deals Canada',
    'gift ideas',
  ],
  shop: [
    'shop fashion online',
    'compare prices',
    'new and pre-loved',
    'secondhand marketplace',
    'designer bags for less',
    'cheap headphones',
    'refurbished electronics',
    'homeware deals',
  ],
  deals: [
    "today's best deals",
    'price drops',
    'Amazon deals today',
    'eBay deals',
    'Black Friday deals',
    'Christmas gift deals',
    'Eid sale',
    'Diwali sale',
    'discount fashion',
  ],
  sell: [
    'sell clothes online',
    'sell on Angelpage',
    'link your online store',
    'sell for charity',
    'list items free',
  ],
  charities: [
    'find a charity',
    'charity shops online',
    'charity storefront',
    'support local charity',
    'charity shop near me',
  ],
  events: [
    'charity appeal',
    'charity fundraiser online',
    'community vote charity',
    'charity live stream',
    'charity events',
  ],
  blog: [
    'shopping tips',
    'how to find deals',
    'sustainable fashion guide',
    'gift guides',
    'thrift tips',
  ],
  howItWorks: [
    'how Angelpage works',
    'buy on Angelpage or partner stores',
    'where your money goes',
    'buyer protection',
  ],
  about: [
    'about Angelpage',
    'shopping marketplace mission',
    'social enterprise marketplace',
  ],
  faq: ['Angelpage FAQ', 'shipping and returns', 'price alerts help'],
  reels: ['charity impact stories', 'charity videos', 'impact reels'],
} as const;

/** Extra search phrasing per category (what people actually type). */
const CATEGORY_TERMS: Record<string, { adjective: string; extra: string[] }> = {
  women: {
    adjective: "women's",
    extra: [
      "secondhand women's clothing",
      "women's thrift clothes",
      'pre-loved womenswear',
    ],
  },
  men: {
    adjective: "men's",
    extra: [
      "secondhand men's clothing",
      "men's thrift clothes",
      'pre-loved menswear',
    ],
  },
  children: {
    adjective: "children's",
    extra: [
      'secondhand kids clothes',
      "pre-loved children's clothing",
      'kids thrift',
    ],
  },
  clothing: {
    adjective: '',
    extra: [
      'secondhand clothing',
      'thrift clothing online',
      'pre-loved clothes',
    ],
  },
  shoes: {
    adjective: '',
    extra: ['secondhand shoes', 'pre-loved trainers', 'used designer shoes'],
  },
  bags: {
    adjective: '',
    extra: ['pre-loved handbags', 'secondhand designer bags', 'used luggage'],
  },
  accessories: {
    adjective: '',
    extra: [
      'secondhand accessories',
      'pre-loved sunglasses',
      'vintage scarves',
    ],
  },
  jewellery: {
    adjective: '',
    extra: ['pre-loved jewelry', 'secondhand jewellery', 'vintage watches'],
  },
  homeware: {
    adjective: '',
    extra: ['secondhand homeware', 'used furniture', 'pre-loved home decor'],
  },
  books: {
    adjective: '',
    extra: ['secondhand books', 'used books online', 'charity shop books'],
  },
  electronics: {
    adjective: '',
    extra: ['refurbished electronics', 'secondhand phones', 'used laptops'],
  },
};

/** How people name the top-level categories in search. */
const CATEGORY_TITLES: Record<string, string> = {
  women: "Women's Clothing",
  men: "Men's Clothing",
  children: "Kids' Clothing",
  clothing: 'Clothing',
  shoes: 'Shoes and Trainers',
  bags: 'Bags and Handbags',
  accessories: 'Accessories',
  jewellery: 'Jewelry and Watches',
  homeware: 'Homeware and Furniture',
  books: 'Books',
  electronics: 'Electronics and Phones',
};

export type CategoryInfo = {
  id: string;
  name: string;
  subCategories: { id: string; name: string }[];
};

export function findCategory(id?: string): CategoryInfo | undefined {
  return categoriesData.categories.find(c => c.id === id) as
    CategoryInfo | undefined;
}

export function findSubcategory(categoryId?: string, subId?: string) {
  return findCategory(categoryId)?.subCategories.find(s => s.id === subId);
}

/** "women's dresses", "boots", "homeware". */
function subject(categoryId: string, subName?: string) {
  const cat = findCategory(categoryId);
  const adj = CATEGORY_TERMS[categoryId]?.adjective;
  const base = subName || cat?.name || categoryId;
  return `${adj && subName ? `${adj} ` : ''}${base}`.toLowerCase();
}

export function categoryKeywords(categoryId: string, subId?: string): string[] {
  const cat = findCategory(categoryId);
  const sub = findSubcategory(categoryId, subId);
  const s = subject(categoryId, sub?.name);
  const list = [
    `${s} deals`,
    `cheap ${s}`,
    `pre-loved ${s}`,
    `secondhand ${s}`,
    `${s} sale`,
    `${s} charity shop`,
    ...(sub ? [] : CATEGORY_TERMS[categoryId]?.extra || []),
    cat?.name || categoryId,
    ...BRAND_KEYWORDS.slice(0, 1),
  ];
  return [...new Set(list)];
}

/** Title (≤ 60 chars before the brand suffix) and description (≤ 155). */
export function categoryCopy(categoryId: string, subId?: string) {
  const cat = findCategory(categoryId);
  const sub = findSubcategory(categoryId, subId);
  const s = subject(categoryId, sub?.name);
  const Subject = s
    .replace(/(^|\s)\S/g, m => m.toUpperCase())
    .replace(/'S\b/g, "'s");
  const catTitle = CATEGORY_TITLES[categoryId] || cat?.name || Subject;
  const title = sub
    ? `${Subject}: Deals, New and Pre-loved`
    : `${catTitle}: Deals, New and Pre-loved`;
  const h1 = sub ? `${s.charAt(0).toUpperCase()}${s.slice(1)}` : catTitle;
  const description = sub
    ? `Compare ${s} from Amazon, eBay, sellers and charity shops on Angelpage. New and pre-loved, with deals and price alerts. USA, UK and Canada.`
    : `Shop ${catTitle.toLowerCase()} for less: compare new and pre-loved picks from Amazon, eBay, sellers and charity shops. Daily deals in the USA, UK and Canada.`;
  const intro = sub
    ? `New and pre-loved ${s} from partner stores, independent sellers and charity shops. Every item shows who sells it and where you pay.`
    : `Browse ${catTitle.toLowerCase()} from Amazon, eBay, independent sellers and charity shops. Pick a section below or scroll the latest listings and deals.`;
  return { title, h1, description, intro };
}
