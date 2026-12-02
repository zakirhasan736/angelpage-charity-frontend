'use client';

import React from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useDispatch } from 'react-redux';
import { HeartHandshake, Minus, Plus, Trash2 } from 'lucide-react';
import Image from '@/components/common/SafeImage';
import {
  updateItemQuantity,
  removeItem,
  updateGuestItemQuantity,
  removeGuestItem,
} from '@/store/cartSlice';
import { calculateProfitSplit } from '@/lib/profitSplit';

type CartProduct = {
  _id: string;
  slug?: string;
  name: string;
  price: number;
  condition?: string;
  size?: string;
  stockRemaining?: number;
  sellerSharePercent?: number;
  images?: { url: string; altText?: string }[];
  charity?: { charityName?: string } | string | null;
  seller?: { firstName?: string; lastName?: string } | string | null;
};

export type CartLine = { productId: CartProduct; quantity: number };

/** The items step: what you're buying, who it supports, change or remove. */
export default function CheckoutItems({
  items,
  loading,
  money,
}: {
  items: CartLine[];
  loading?: boolean;
  money: (n: number) => string;
}) {
  const dispatch = useDispatch();
  const { data: session } = useSession() || {};
  const userId = session?.user?.id;
  const token = (session as { token?: string } | null)?.token;

  const changeQty = (productId: string, change: number) => {
    if (!userId) dispatch(updateGuestItemQuantity({ productId, quantityChange: change }));
    // @ts-expect-error thunk typing comes from a JS slice
    else dispatch(updateItemQuantity({ userId, productId, quantityChange: change, token }));
  };
  const remove = (productId: string) => {
    if (!userId) dispatch(removeGuestItem(productId));
    // @ts-expect-error thunk typing comes from a JS slice
    else dispatch(removeItem({ userId, productId, token }));
  };

  if (loading) {
    return (
      <ul className="divide-y divide-[#F0EBF2]">
        {[0, 1].map(i => (
          <li key={i} className="flex gap-4 py-4">
            <span className="skeleton h-24 w-20 shrink-0 rounded-xl bg-[#F1ECF4]" />
            <span className="flex-1 space-y-2 pt-1">
              <span className="skeleton block h-3 w-2/3 rounded bg-[#F1ECF4]" />
              <span className="skeleton block h-3 w-1/3 rounded bg-[#F1ECF4]" />
            </span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="divide-y divide-[#F0EBF2]">
      {items.map(item => {
        const p = item.productId;
        if (!p) return null;
        const line = (p.price || 0) * (item.quantity || 0);
        const split = calculateProfitSplit(line, p.sellerSharePercent ?? 0);
        const charity =
          typeof p.charity === 'object' && p.charity?.charityName
            ? p.charity.charityName
            : '';
        const canStep = (p.stockRemaining ?? 1) > 1;
        return (
          <li key={p._id} className="flex gap-4 py-4 first:pt-1 last:pb-1">
            <Link
              href={p.slug ? `/product/${p.slug}` : '#'}
              className="relative h-[104px] w-[84px] shrink-0 overflow-hidden rounded-2xl bg-[#F6EEFA]"
            >
              {p.images?.[0]?.url ? (
                <Image src={p.images[0].url} alt={p.images[0].altText || p.name} fill sizes="84px" className="object-cover" />
              ) : null}
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="line-clamp-2 text-[15px] leading-snug font-semibold text-[#0B0112]">{p.name}</p>
                  <p className="mt-0.5 text-[13px] text-[#6B686E]">
                    {[p.condition, p.size].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <p className="shrink-0 text-[15px] font-semibold text-[#0B0112] tabular-nums">{money(line)}</p>
              </div>
              <p className="mt-1.5 inline-flex max-w-full items-center gap-1.5 self-start rounded-full bg-[#F2E8F8] px-2.5 py-1 text-[12px] font-medium text-[#3B055C]">
                <HeartHandshake className="h-3.5 w-3.5 shrink-0 text-[#611192]" aria-hidden />
                <span className="truncate">
                  {money(split.charityProfit)} to {charity || 'charity'}
                </span>
              </p>
              <div className="mt-auto flex items-center justify-between pt-2">
                {canStep ? (
                  <div className="flex h-9 items-center rounded-full ring-1 ring-[#E2DDE5]" role="group" aria-label={`Quantity of ${p.name}`}>
                    <button type="button" onClick={() => changeQty(p._id, -1)} disabled={item.quantity <= 1} aria-label="One less" className="flex h-9 w-9 items-center justify-center rounded-full disabled:opacity-30">
                      <Minus className="h-4 w-4" aria-hidden />
                    </button>
                    <span className="w-6 text-center text-[14px] font-semibold tabular-nums">{item.quantity}</span>
                    <button type="button" onClick={() => changeQty(p._id, 1)} disabled={item.quantity >= (p.stockRemaining ?? 1)} aria-label="One more" className="flex h-9 w-9 items-center justify-center rounded-full disabled:opacity-30">
                      <Plus className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                ) : (
                  <span className="text-[12.5px] text-[#8A888C]">One of a kind</span>
                )}
                <button
                  type="button"
                  onClick={() => remove(p._id)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-[#6B686E] transition hover:bg-[#F7F2FA] hover:text-[#B42318]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden /> Remove
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
