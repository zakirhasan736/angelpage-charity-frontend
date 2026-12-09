'use client';

import { formatPrice } from '@/lib/price';
import React from 'react';
import Link from 'next/link';
import { BellRing, Trash2 } from 'lucide-react';
import Image from '@/components/common/SafeImage';
import {
  useDeletePriceAlertMutation,
  useGetMyAlertsQuery,
} from '@/store/api/angelpageApi';
import DealAlertsToggle from './DealAlertsToggle';
import { productDeal } from '@/lib/productOrigin';

const money = (n: number, currency?: string | null) => formatPrice(n, currency);

/** Account: items the shopper is watching for price drops, plus the deal-alerts switch. */
export default function PriceAlertsPanel() {
  const { data, isLoading } = useGetMyAlertsQuery(undefined);
  const [remove] = useDeletePriceAlertMutation();
  const alerts: any[] = data?.alerts || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 rounded-[22px] bg-[#FAF8FB] p-5 ring-1 ring-[#ECE8EE] max-[767px]:flex-col max-[767px]:items-start">
        <div>
          <p className="text-[16px] font-semibold text-[#0B0112]">
            Deals and seasonal offers
          </p>
          <p className="mt-0.5 text-[13px] text-[#5D5866]">
            Hear about price drops and festival sales (Eid, Diwali, Christmas,
            Black Friday…) in Angelpage and on your phone.
          </p>
        </div>
        <DealAlertsToggle />
      </div>

      <div>
        <h3 className="text-[16px] font-semibold text-[#0B0112]">
          Price alerts
        </h3>
        {isLoading ? (
          <p className="mt-3 text-[14px] text-[#6B6672]">Loading…</p>
        ) : alerts.length === 0 ? (
          <div className="mt-3 flex flex-col items-center rounded-[22px] bg-[#FAF8FB] px-6 py-12 text-center">
            <BellRing className="h-6 w-6 text-[#611192]" aria-hidden />
            <p className="mt-3 text-[15px] font-medium text-[#0B0112]">
              No price alerts yet
            </p>
            <p className="mt-1 text-[13px] text-[#6B6672]">
              Tap “Alert me on a price drop” on any product page.
            </p>
            <Link
              href="/product"
              className="mt-5 inline-flex h-11 items-center rounded-full bg-[#611192] px-5 text-[14px] font-semibold text-white"
            >
              Browse the shop
            </Link>
          </div>
        ) : (
          <ul className="mt-3 space-y-2">
            {alerts.map(a => {
              const p = a.product || {};
              const now = Number(p.price) || 0;
              const dropped = a.priceAtSignup && now < a.priceAtSignup;
              const d = productDeal(p);
              return (
                <li
                  key={a.id}
                  className="flex items-center gap-3 rounded-2xl border border-[#ECE8EE] bg-white p-3"
                >
                  <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#F3EEF6]">
                    {p.images?.[0]?.url ? (
                      <Image
                        src={p.images[0].url}
                        alt=""
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : null}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/product/${p.slug || p._id}`}
                      className="line-clamp-1 text-[14px] font-medium text-[#0B0112] hover:text-[#611192]"
                    >
                      {p.name}
                    </Link>
                    <p className="mt-0.5 text-[13px]">
                      <span
                        className={`font-semibold ${dropped || d ? 'text-[#C8102E]' : 'text-[#0B0112]'}`}
                      >
                        {money(now, p.currency)}
                      </span>
                      {dropped ? (
                        <s className="ml-1.5 text-[12px] text-[#8A888C]">
                          {money(a.priceAtSignup, p.currency)}
                        </s>
                      ) : null}
                      <span className="ml-2 text-[12px] text-[#6B6672]">
                        {a.targetPrice
                          ? `Alert at ${money(a.targetPrice, p.currency)} or less`
                          : 'Any price drop'}
                      </span>
                    </p>
                    {p.isArchived || p.status !== 'LIVE' ? (
                      <p className="text-[12px] text-[#8A888C]">
                        No longer available
                      </p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(String(a.productId))}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-[#6B6672] hover:bg-[#FFF1F4] hover:text-[#B0002A]"
                    aria-label={`Stop watching ${p.name}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
