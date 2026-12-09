import { describe, expect, it } from 'vitest';
import { productDeal, productOrigin } from './productOrigin';

describe('productOrigin', () => {
  it('uses the API origin when present', () => {
    expect(
      productOrigin({ origin: { type: 'charity', label: 'Shelter Paws' } })
    ).toMatchObject({ type: 'charity', partner: false });
  });
  it('detects partner stores from the link', () => {
    expect(
      productOrigin({
        checkoutMode: 'affiliate_redirect',
        affiliateUrl: 'https://www.amazon.com/dp/X',
      }).type
    ).toBe('amazon');
    expect(
      productOrigin({ checkoutMode: 'ebay_redirect', ebayItemId: '1' }).type
    ).toBe('ebay');
    expect(
      productOrigin({
        checkoutMode: 'affiliate_redirect',
        affiliateUrl: 'https://mia.shop/p',
        affiliateStoreName: 'Mia Vintage',
      })
    ).toMatchObject({ type: 'store', label: 'Mia Vintage', partner: true });
  });
  it('tells charity shops from sellers for direct sales', () => {
    expect(
      productOrigin({
        sellerType: 'CHARITY',
        charity: { charityName: 'Oxfam' },
      }).type
    ).toBe('charity');
    expect(
      productOrigin({
        seller: { firstName: 'Ana' },
        charity: { charityName: 'Oxfam' },
      }).type
    ).toBe('seller');
  });
});

describe('productDeal', () => {
  it('works out percent off from a was price', () => {
    expect(productDeal({ price: 80, compareAtPrice: 100 })).toEqual({
      wasPrice: 100,
      percentOff: 20,
    });
  });
  it('ignores old price drops', () => {
    const old = new Date(Date.now() - 40 * 864e5).toISOString();
    expect(
      productDeal({ price: 80, previousPrice: 100, priceDroppedAt: old })
    ).toBeNull();
  });
});
