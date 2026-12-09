/**
 * Where a product comes from, so every card and page can say who sells it.
 * The API sends `origin` on listing and detail responses; older responses
 * (or cached data) fall back to the same rules here.
 *
 *   amazon / ebay / store   partner stores: bought on their site
 *   charity                 a charity's own storefront on Angelpage
 *   seller                  an independent seller on Angelpage
 *   angelpage               the Angelpage team
 */
import { affiliatePartner } from './affiliate';

export type OriginType =
  'amazon' | 'ebay' | 'store' | 'charity' | 'seller' | 'angelpage';

export type ProductOrigin = {
  type: OriginType;
  label: string;
  partner: boolean;
  charityName?: string;
  storefrontId?: string;
};

export type DealInfo = { wasPrice: number; percentOff: number };

type OriginLike = {
  origin?: Partial<ProductOrigin> | null;
  checkoutMode?: string;
  affiliateUrl?: string | null;
  ebayAffiliateUrl?: string | null;
  outboundUrl?: string | null;
  ebayItemId?: string | null;
  affiliateStoreName?: string | null;
  sellerType?: string | null;
  seller?: {
    firstName?: string;
    lastName?: string;
    charityName?: string;
  } | null;
  charity?: { charityName?: string; storefrontId?: string } | null;
  deal?: DealInfo | null;
  price?: number | string;
  compareAtPrice?: number | null;
  previousPrice?: number | null;
  priceDroppedAt?: string | null;
};

const TYPES: OriginType[] = [
  'amazon',
  'ebay',
  'store',
  'charity',
  'seller',
  'angelpage',
];

export function productOrigin(p?: OriginLike | null): ProductOrigin {
  if (!p) return { type: 'angelpage', label: 'Angelpage', partner: false };
  const o = p.origin;
  if (o?.type && TYPES.includes(o.type as OriginType)) {
    return {
      type: o.type as OriginType,
      label: o.label || ORIGIN_META[o.type as OriginType].name,
      partner: ['amazon', 'ebay', 'store'].includes(o.type),
      charityName: o.charityName,
      storefrontId: o.storefrontId,
    };
  }
  const partner = affiliatePartner(p);
  if (partner) {
    const type: OriginType =
      partner.name === 'Amazon'
        ? 'amazon'
        : partner.name === 'eBay'
          ? 'ebay'
          : 'store';
    return { type, label: partner.name, partner: true };
  }
  const charityName = p.charity?.charityName;
  const sellerName = [p.seller?.firstName, p.seller?.lastName]
    .filter(Boolean)
    .join(' ');
  if (p.sellerType === 'CHARITY' || (!sellerName && charityName)) {
    return {
      type: 'charity',
      label: charityName || 'Charity shop',
      partner: false,
      charityName,
      storefrontId: p.charity?.storefrontId,
    };
  }
  if (sellerName)
    return { type: 'seller', label: sellerName, partner: false, charityName };
  return { type: 'angelpage', label: 'Angelpage', partner: false };
}

const DEAL_WINDOW = 30 * 864e5;

/** "Was" price and % off, from the API or worked out the same way. */
export function productDeal(p?: OriginLike | null): DealInfo | null {
  if (!p) return null;
  if (p.deal && p.deal.percentOff > 0) return p.deal;
  const price = Number(p.price) || 0;
  const recent =
    p.priceDroppedAt && Date.now() - Date.parse(p.priceDroppedAt) < DEAL_WINDOW;
  const was = Math.max(
    Number(p.compareAtPrice) || 0,
    recent ? Number(p.previousPrice) || 0 : 0
  );
  if (!price || was <= price) return null;
  return { wasPrice: was, percentOff: Math.round(((was - price) / was) * 100) };
}

/** Display names and short copy per origin, used by badges, filters and the store strip. */
export const ORIGIN_META: Record<
  OriginType,
  { name: string; group: string; short: string; checkout: string }
> = {
  amazon: {
    name: 'Amazon',
    group: 'Amazon',
    short: 'Amazon',
    checkout: 'Buy on Amazon',
  },
  ebay: { name: 'eBay', group: 'eBay', short: 'eBay', checkout: 'Buy on eBay' },
  store: {
    name: 'Partner store',
    group: 'Other stores',
    short: 'Store',
    checkout: 'Buy on the store’s site',
  },
  charity: {
    name: 'Charity shop',
    group: 'Charity shops',
    short: 'Charity',
    checkout: 'Angelpage checkout',
  },
  seller: {
    name: 'Independent seller',
    group: 'Independent sellers',
    short: 'Seller',
    checkout: 'Angelpage checkout',
  },
  angelpage: {
    name: 'Angelpage',
    group: 'Angelpage',
    short: 'Angelpage',
    checkout: 'Angelpage checkout',
  },
};

/** The order filters and strips show origins in: on-site first, partners after. */
export const ORIGIN_ORDER: OriginType[] = [
  'charity',
  'seller',
  'angelpage',
  'amazon',
  'ebay',
  'store',
];
