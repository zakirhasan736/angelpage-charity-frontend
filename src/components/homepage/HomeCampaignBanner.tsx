'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, CalendarDays, Sparkles } from 'lucide-react';
import ProductRail from '@/components/common/product-slider/ProductRail';
import {
  useGetActiveCampaignsQuery,
  useGetCampaignQuery,
} from '@/store/api/angelpageApi';
import { useMarket } from '@/lib/useMarket';

export type Campaign = {
  key: string;
  name: string;
  kind: string;
  eventDate: string;
  startsAt: string;
  endsAt: string;
  headline?: string;
  blurb?: string;
  greeting?: string;
  dateNote?: string;
  theme?: { accent?: string; tint?: string };
};

export const campaignDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });

export const daysUntil = (iso: string) =>
  Math.ceil((Date.parse(iso) - Date.now()) / 864e5);

/** "Coming up" chips: the next festivals and holidays, each linking to its shop. */
export function UpcomingCampaigns({
  items,
  className = '',
}: {
  items: Campaign[];
  className?: string;
}) {
  if (!items.length) return null;
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span className="flex shrink-0 items-center gap-1.5 text-[12px] font-semibold tracking-[0.14em] text-[#8A888C] uppercase">
        <CalendarDays className="h-4 w-4" aria-hidden /> Coming up
      </span>
      <ul className="ap-no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {items.slice(0, 5).map(c => (
          <li key={c.key} className="shrink-0">
            <Link
              href={`/deals/${c.key}`}
              className="flex h-9 items-center gap-2 rounded-full bg-white px-3.5 text-[13px] font-medium text-[#2A2730] ring-1 ring-[#E6DEEC] transition hover:ring-[#611192]"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: c.theme?.accent || '#611192' }}
                aria-hidden
              />
              {c.name}
              <span className="text-[12px] text-[#8A888C]">
                {campaignDate(c.eventDate)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Seasonal campaign on the homepage: whatever festival or holiday is running in
 * the shopper's market (Christmas, Eid, Diwali, Black Friday…), with its picks,
 * and the next few coming up.
 */
export default function HomeCampaignBanner() {
  const market = useMarket();
  const { data } = useGetActiveCampaignsQuery(market);
  const live: Campaign | undefined = data?.live?.[0];
  const { data: detail, isLoading } = useGetCampaignQuery(
    { key: live?.key || '' },
    { skip: !live }
  );
  const upcoming: Campaign[] = data?.upcoming || [];

  if (!live) {
    return upcoming.length ? (
      <section className="bg-white pt-2 pb-4">
        <div className="custom-container">
          <UpcomingCampaigns items={upcoming} />
        </div>
      </section>
    ) : null;
  }

  const accent = live.theme?.accent || '#611192';
  const tint = live.theme?.tint || '#F5EEFA';
  const left = daysUntil(live.eventDate);

  return (
    <section className="bg-white pt-4 pb-2">
      <div className="custom-container">
        <div
          className="relative overflow-hidden rounded-[28px] px-10 py-9 md:px-7 md:py-7 sm:rounded-[22px] sm:px-5 sm:py-6"
          style={{
            background: `linear-gradient(120deg, ${tint} 0%, #ffffff 70%)`,
            boxShadow: `inset 0 0 0 1px ${accent}22`,
          }}
        >
          <span
            className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full opacity-20 blur-2xl"
            style={{ background: accent }}
            aria-hidden
          />
          <div className="relative flex items-end justify-between gap-6 md:flex-col md:items-start">
            <div className="max-w-[620px]">
              <p
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[12px] font-semibold ring-1"
                style={{
                  color: accent,
                  ['--tw-ring-color' as string]: `${accent}33`,
                }}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                {live.greeting || live.name}
                {left > 0 ? (
                  <span className="text-[#6B6672]">
                    {' '}
                    · {left === 1 ? 'tomorrow' : `in ${left} days`}
                  </span>
                ) : null}
              </p>
              <h2 className="ap-display mt-3 text-[38px] leading-[1.08] text-[#0B0112] md:text-[32px] sm:text-[27px]">
                {live.headline || live.name}
              </h2>
              {live.blurb ? (
                <p className="mt-2 text-[15.5px] leading-relaxed text-[#4A4452] sm:text-[14px]">
                  {live.blurb}
                </p>
              ) : null}
              {live.dateNote ? (
                <p className="mt-1.5 text-[12px] text-[#8A888C]">
                  {live.dateNote}
                </p>
              ) : null}
            </div>
            <Link
              href={`/deals/${live.key}`}
              className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full px-6 text-[15px] font-semibold text-white shadow-[0_10px_24px_rgba(11,1,18,0.18)] transition hover:opacity-90"
              style={{ background: accent }}
            >
              Shop {live.name} <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
          <UpcomingCampaigns
            items={upcoming}
            className="relative mt-6 sm:mt-5"
          />
        </div>
      </div>
      <ProductRail
        eyebrow={live.name}
        title={`${live.name} picks`}
        description="Gifts, outfits and home pieces for the season, deals first."
        products={detail?.products || []}
        loading={isLoading}
        viewAllHref={`/deals/${live.key}`}
        className="bg-white"
      />
    </section>
  );
}
