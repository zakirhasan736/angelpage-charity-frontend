/**
 * Prices in the right currency. Each product belongs to one market and is
 * priced in its currency (US → USD, UK → GBP, Canada → CAD); shoppers see the
 * products of the market they picked, so the two normally match.
 */
import { preferredCurrency } from '@/lib/marketPreference';

export type Currency = 'USD' | 'GBP' | 'CAD';
export const MARKET_CURRENCY: Record<string, Currency> = {
  US: 'USD',
  GB: 'GBP',
  CA: 'CAD',
};

const LOCALE: Record<Currency, string> = {
  USD: 'en-US',
  GBP: 'en-GB',
  CAD: 'en-CA',
};

const fmtCache = new Map<string, Intl.NumberFormat>();

/** Format an amount: the product's own currency first, else the shopper's market currency. */
export function formatPrice(
  amount: number | string | null | undefined,
  currency?: string | null,
  lang: 'en' | 'fr' = 'en'
) {
  const cur = (
    ['USD', 'GBP', 'CAD'].includes(String(currency))
      ? currency
      : preferredCurrency()
  ) as Currency;
  const locale = cur === 'CAD' && lang === 'fr' ? 'fr-CA' : LOCALE[cur];
  const key = `${locale}|${cur}`;
  let f = fmtCache.get(key);
  if (!f) {
    f = new Intl.NumberFormat(locale, { style: 'currency', currency: cur });
    fmtCache.set(key, f);
  }
  return f.format(Number(amount) || 0);
}

/** Currency symbol for inputs ("$", "£", "CA$"). */
export function currencySymbol(currency?: string | null) {
  const s = formatPrice(0, currency).replace(/[\d.,\s]/g, '');
  return s || '$';
}
