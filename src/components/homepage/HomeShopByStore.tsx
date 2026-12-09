'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  BadgeCheck,
  HeartHandshake,
  ShoppingBag,
  Store,
  UserRound,
} from 'lucide-react';
import { useGetOriginCountsQuery } from '@/store/api/angelpageApi';
import { ORIGIN_TONE } from '@/components/common/origin/OriginBadge';
import type { OriginType } from '@/lib/productOrigin';

const TILES: {
  type: OriginType;
  title: string;
  copy: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    type: 'charity',
    title: 'Charity shops',
    copy: 'Bought on Angelpage, straight from charity storefronts',
    Icon: HeartHandshake,
  },
  {
    type: 'seller',
    title: 'Independent sellers',
    copy: 'Pre-loved and new, with Angelpage checkout',
    Icon: UserRound,
  },
  {
    type: 'amazon',
    title: 'Amazon',
    copy: 'Picks from Amazon; you buy on Amazon',
    Icon: ShoppingBag,
  },
  {
    type: 'ebay',
    title: 'eBay',
    copy: 'Finds from eBay; you buy on eBay',
    Icon: ShoppingBag,
  },
  {
    type: 'store',
    title: 'Online stores',
    copy: 'Sellers’ own shops and partner brands',
    Icon: Store,
  },
  {
    type: 'angelpage',
    title: 'Angelpage picks',
    copy: 'Listed by the Angelpage team',
    Icon: BadgeCheck,
  },
];

/**
 * "Shop by store": every place items come from, with live counts. Tiles with
 * nothing in them are hidden once counts load.
 */
export default function HomeShopByStore() {
  const { data: counts } = useGetOriginCountsQuery(undefined);
  const tiles = counts
    ? TILES.filter(t => (counts[t.type] || 0) > 0)
    : TILES.slice(0, 5);
  if (tiles.length < 2) return null;

  return (
    <section className="ap-section bg-white">
      <div className="custom-container">
        <div className="flex items-end justify-between gap-6 sm:flex-col sm:items-start sm:gap-2">
          <div>
            <p className="flex items-center gap-2 text-[12px] font-semibold tracking-[0.16em] text-[#611192] uppercase">
              <span className="h-px w-6 bg-[#611192]" aria-hidden /> Shop by
              store
            </p>
            <h2 className="ap-display mt-2 text-[40px] leading-tight text-[#0B0112] md:text-[34px] sm:text-[28px]">
              One search, many stores
            </h2>
          </div>
          <p className="max-w-[420px] text-[15px] text-[#5C5560] sm:text-[14px]">
            Every item shows who sells it and where you pay, so you always know
            what you’re buying.
          </p>
        </div>
        <ul className="mt-8 grid grid-cols-3 gap-4 md:grid-cols-2 sm:mt-6 sm:gap-3">
          {tiles.map(({ type, title, copy, Icon }) => {
            const tone = ORIGIN_TONE[type];
            const n = counts?.[type];
            return (
              <li key={type}>
                <Link
                  href={`/product?origin=${type}`}
                  className="group flex h-full items-start gap-4 rounded-[22px] bg-[#FAF8FB] p-5 ring-1 ring-[#ECE8EE] transition hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_14px_34px_rgba(11,1,18,0.08)] sm:gap-3 sm:p-4"
                >
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl sm:h-10 sm:w-10"
                    style={{ background: tone.bg, color: tone.fg }}
                  >
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-[16px] font-semibold text-[#0B0112] sm:text-[14.5px]">
                        {title}
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-[#8A888C] transition group-hover:text-[#611192]"
                        aria-hidden
                      />
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-[#5D5866] sm:text-[12px]">
                      {copy}
                    </span>
                    {typeof n === 'number' ? (
                      <span
                        className="mt-2 block text-[12px] font-semibold"
                        style={{ color: tone.fg }}
                      >
                        {n.toLocaleString('en-US')} {n === 1 ? 'item' : 'items'}
                      </span>
                    ) : null}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
