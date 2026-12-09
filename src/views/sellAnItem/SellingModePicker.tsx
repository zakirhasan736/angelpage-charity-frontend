'use client';

import React from 'react';
import { ExternalLink, ShoppingBag } from 'lucide-react';

export type SellingMode = 'direct' | 'link';

/**
 * First choice on the sell form: sell the item on Angelpage (cart, checkout,
 * payment here) or list it as a link to your own store, where the shopper
 * buys it (affiliate / outbound listing).
 */
export default function SellingModePicker({
  mode,
  affiliateUrl,
  storeName,
  onChange,
}: {
  mode: SellingMode;
  affiliateUrl: string;
  storeName: string;
  onChange: (next: {
    sellingMode?: SellingMode;
    affiliateUrl?: string;
    storeName?: string;
  }) => void;
}) {
  const options: {
    id: SellingMode;
    title: string;
    text: string;
    icon: typeof ShoppingBag;
  }[] = [
    {
      id: 'direct',
      title: 'Sell on Angelpage',
      text: 'Shoppers buy here. We handle checkout and payment, and you ship the item.',
      icon: ShoppingBag,
    },
    {
      id: 'link',
      title: 'Link to my store',
      text: 'Show it on Angelpage; the Buy button takes shoppers to your store (or eBay, Etsy…) to pay.',
      icon: ExternalLink,
    },
  ];

  return (
    <section
      className="rounded-3xl border border-[#E6E3E7] bg-white p-5"
      aria-labelledby="selling-mode"
    >
      <p id="selling-mode" className="text-[15px] font-semibold text-[#0B0112]">
        How do you sell this item?
      </p>
      <div
        className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-1"
        role="radiogroup"
        aria-labelledby="selling-mode"
      >
        {options.map(({ id, title, text, icon: Icon }) => {
          const on = mode === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange({ sellingMode: id })}
              className={`flex items-start gap-3 rounded-2xl p-4 text-left transition ${
                on
                  ? 'bg-[#FCF2FF] ring-2 ring-[#611192]'
                  : 'bg-white ring-1 ring-[#E6E3E7] hover:ring-[#C9A9DF]'
              }`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${on ? 'bg-[#611192] text-white' : 'bg-[#F2E8F8] text-[#611192]'}`}
              >
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <span>
                <span className="block text-[14px] font-semibold text-[#0B0112]">
                  {title}
                </span>
                <span className="mt-0.5 block text-[12.5px] leading-snug text-[#5C5560]">
                  {text}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {mode === 'link' ? (
        <div className="mt-4 grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-3 sm:grid-cols-1">
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium text-[#2A2730]">
              Link to this item in your store
            </span>
            <input
              type="url"
              inputMode="url"
              placeholder="https://yourstore.com/products/…"
              value={affiliateUrl}
              onChange={e => onChange({ affiliateUrl: e.target.value })}
              className="h-12 w-full rounded-xl border border-[#E2DDE5] px-4 text-[15px] outline-none focus:border-[#611192] focus:ring-2 focus:ring-[#611192]/15"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium text-[#2A2730]">
              Store name <span className="text-[#8A888C]">(optional)</span>
            </span>
            <input
              placeholder="e.g. Harbor Thrift"
              maxLength={60}
              value={storeName}
              onChange={e => onChange({ storeName: e.target.value })}
              className="h-12 w-full rounded-xl border border-[#E2DDE5] px-4 text-[15px] outline-none focus:border-[#611192] focus:ring-2 focus:ring-[#611192]/15"
            />
          </label>
          <p className="col-span-full text-[12px] text-[#8A888C]">
            The button will read “Buy on {storeName.trim() || 'your store'}”.
            You don’t need shipping details here; price and stock are what your
            store shows. Got a whole catalogue? Connect it once under{' '}
            <strong>Affiliate products</strong> in your dashboard.
          </p>
        </div>
      ) : null}
    </section>
  );
}
