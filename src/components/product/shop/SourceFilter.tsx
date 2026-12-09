'use client';

import React, { useMemo } from 'react';
import { Flame } from 'lucide-react';
import {
  productDeal,
  productOrigin,
  ORIGIN_META,
  type OriginType,
} from '@/lib/productOrigin';
import { ORIGIN_TONE } from '@/components/common/origin/OriginBadge';

/** '' = everything; 'onsite' = bought on Angelpage; 'partner' = partner stores; 'deals' = discounted. */
export type SourceKey = '' | OriginType | 'onsite' | 'partner' | 'deals';

type Item = Parameters<typeof productOrigin>[0];

export function matchesSource(p: Item, key: SourceKey) {
  if (!key) return true;
  if (key === 'deals') return Boolean(productDeal(p));
  const o = productOrigin(p);
  if (key === 'onsite') return !o.partner;
  if (key === 'partner') return o.partner;
  return o.type === key;
}

const CHIPS: { key: SourceKey; label: string; hint?: string }[] = [
  { key: '', label: 'All' },
  {
    key: 'onsite',
    label: 'Sold on Angelpage',
    hint: 'Secure Angelpage checkout',
  },
  { key: 'charity', label: ORIGIN_META.charity.group },
  { key: 'seller', label: ORIGIN_META.seller.group },
  { key: 'amazon', label: 'Amazon' },
  { key: 'ebay', label: 'eBay' },
  { key: 'store', label: ORIGIN_META.store.group },
  { key: 'deals', label: 'Deals' },
];

/**
 * "Where to buy" row on the shop: lets shoppers pick items sold on Angelpage
 * (charity shops, sellers) or partner stores (Amazon, eBay, others), or deals.
 * Chips with no items are hidden so the row only offers real choices.
 */
export default function SourceFilter({
  products,
  value,
  onChange,
}: {
  products: Item[];
  value: SourceKey;
  onChange: (v: SourceKey) => void;
}) {
  const counts = useMemo(() => {
    const c: Record<string, number> = { '': products.length };
    for (const p of products) {
      const o = productOrigin(p);
      c[o.type] = (c[o.type] || 0) + 1;
      c[o.partner ? 'partner' : 'onsite'] =
        (c[o.partner ? 'partner' : 'onsite'] || 0) + 1;
      if (productDeal(p)) c.deals = (c.deals || 0) + 1;
    }
    return c;
  }, [products]);

  const visible = CHIPS.filter(
    ch => ch.key === '' || ch.key === value || (counts[ch.key] || 0) > 0
  );
  // with one kind of seller only, the row adds nothing
  if (visible.length <= 2 && !value) return null;

  return (
    <div className="flex items-center gap-3">
      <span className="shrink-0 text-[12px] font-semibold tracking-[0.14em] text-[#8A888C] uppercase sm:hidden">
        Where to buy
      </span>
      <div
        role="radiogroup"
        aria-label="Where to buy"
        className="ap-no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
      >
        {visible.map(ch => {
          const active = value === ch.key;
          const tone =
            ch.key && ch.key in ORIGIN_TONE
              ? ORIGIN_TONE[ch.key as OriginType]
              : null;
          return (
            <button
              key={ch.key || 'all'}
              type="button"
              role="radio"
              aria-checked={active}
              title={ch.hint}
              onClick={() => onChange(active && ch.key ? '' : ch.key)}
              className={`flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[14px] font-medium transition ${
                active
                  ? 'border-[#0B0112] bg-[#0B0112] text-white'
                  : 'border-[#E2DDE5] bg-white text-[#2A2330] hover:border-[#611192] hover:text-[#611192]'
              }`}
            >
              {ch.key === 'deals' ? (
                <Flame
                  className={`h-4 w-4 ${active ? 'text-white' : 'text-[#C8102E]'}`}
                  aria-hidden
                />
              ) : tone ? (
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ background: active ? '#fff' : tone.dot }}
                  aria-hidden
                />
              ) : null}
              {ch.label}
              <span
                className={`text-[12px] ${active ? 'text-white/70' : 'text-[#8A888C]'}`}
              >
                {counts[ch.key] || 0}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
