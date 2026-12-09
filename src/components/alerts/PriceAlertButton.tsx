'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Bell, BellOff, BellRing } from 'lucide-react';
import { useSession } from 'next-auth/react';
import {
  useCreatePriceAlertMutation,
  useDeletePriceAlertMutation,
  useGetProductAlertQuery,
} from '@/store/api/angelpageApi';
import { ToastService } from '@/components/elements/notifications/ToastService';
import { currencySymbol, formatPrice } from '@/lib/price';

/**
 * "Alert me": notify when this item gets cheaper (any drop, or at/below a
 * target price) or is back in stock. Notifications arrive in the bell and as
 * phone push in the apps.
 */
export default function PriceAlertButton({
  productId,
  price,
  productSlug,
  currency,
  className = '',
}: {
  productId: string;
  price: number;
  productSlug?: string;
  currency?: string | null;
  className?: string;
}) {
  const { status } = useSession() || {};
  const signedIn = status === 'authenticated';
  const { data } = useGetProductAlertQuery(productId, {
    skip: !signedIn || !productId,
  });
  const [create, { isLoading: saving }] = useCreatePriceAlertMutation();
  const [remove, { isLoading: removing }] = useDeletePriceAlertMutation();
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState('');
  const watching = Boolean(data?.watching);

  const base =
    'inline-flex h-10 items-center gap-2 rounded-full px-4 text-[13.5px] font-semibold ring-1 transition disabled:opacity-60';

  if (!signedIn) {
    return (
      <Link
        href={`/auth/login?callbackUrl=${encodeURIComponent(`/product/${productSlug || productId}`)}`}
        className={`${base} bg-white text-[#0B0112] ring-[#E2DDE5] hover:ring-[#611192] ${className}`}
      >
        <Bell className="h-4 w-4 text-[#611192]" aria-hidden /> Alert me on a
        price drop
      </Link>
    );
  }

  if (watching) {
    return (
      <button
        type="button"
        disabled={removing}
        onClick={async () => {
          try {
            await remove(productId).unwrap();
            ToastService.success('Price alert removed');
          } catch {
            ToastService.error('Could not remove the alert');
          }
        }}
        className={`${base} bg-[#E8F6EF] text-[#0F5132] ring-[#BFE6D2] ${className}`}
        title="Tap to stop watching"
      >
        <BellRing className="h-4 w-4" aria-hidden />
        {data?.targetPrice
          ? `Watching for ${formatPrice(data.targetPrice, currency)} or less`
          : 'Watching for price drops'}
        <BellOff className="h-3.5 w-3.5 opacity-60" aria-hidden />
      </button>
    );
  }

  const save = async (targetPrice?: number) => {
    try {
      await create({ productId, targetPrice }).unwrap();
      setOpen(false);
      ToastService.success('We’ll let you know when the price drops');
    } catch {
      ToastService.error('Could not save the alert');
    }
  };

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
        className={`${base} bg-white text-[#0B0112] ring-[#E2DDE5] hover:ring-[#611192]`}
      >
        <Bell className="h-4 w-4 text-[#611192]" aria-hidden /> Alert me on a
        price drop
      </button>
      {open ? (
        <div className="absolute top-[calc(100%+8px)] left-0 z-40 w-[290px] rounded-2xl border border-[#ECE8EE] bg-white p-4 shadow-[0_18px_50px_rgba(11,1,18,0.14)]">
          <p className="text-[14px] font-semibold text-[#0B0112]">
            Get a price alert
          </p>
          <p className="mt-0.5 text-[12.5px] text-[#5D5866]">
            We’ll notify you in Angelpage and on your phone.
          </p>
          <button
            type="button"
            disabled={saving}
            onClick={() => save()}
            className="mt-3 h-10 w-full rounded-full bg-[#611192] text-[13.5px] font-semibold text-white disabled:opacity-60"
          >
            Any price drop
          </button>
          <form
            className="mt-2 flex items-center gap-2"
            onSubmit={e => {
              e.preventDefault();
              const n = Number(target);
              if (!n || n <= 0) return ToastService.error('Enter a price');
              if (n >= price)
                return ToastService.error('Pick a price below the current one');
              save(n);
            }}
          >
            <label className="flex h-10 flex-1 items-center gap-1 rounded-full px-3 ring-1 ring-[#E2DDE5] focus-within:ring-[#611192]">
              <span className="text-[13px] text-[#8A888C]">
                {currencySymbol(currency)}
              </span>
              <input
                inputMode="decimal"
                value={target}
                onChange={e => setTarget(e.target.value.replace(/[^\d.]/g, ''))}
                placeholder={`Below ${price.toFixed(2)}`}
                aria-label="Target price"
                className="w-full bg-transparent text-[13.5px] outline-none"
              />
            </label>
            <button
              type="submit"
              disabled={saving}
              className="h-10 rounded-full px-4 text-[13px] font-semibold text-[#611192] ring-1 ring-[#E2DDE5]"
            >
              Set
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
