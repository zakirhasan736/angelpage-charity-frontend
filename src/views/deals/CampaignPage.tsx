'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Sparkles } from 'lucide-react';
import {
  useGetActiveCampaignsQuery,
  useGetCampaignQuery,
} from '@/store/api/angelpageApi';
import { useMarket } from '@/lib/useMarket';
import DealAlertsToggle from '@/components/alerts/DealAlertsToggle';
import {
  type Campaign,
  UpcomingCampaigns,
  campaignDate,
  daysUntil,
} from '@/components/homepage/HomeCampaignBanner';
import DealsGrid from './DealsGrid';

export default function CampaignPage({ campaignKey }: { campaignKey: string }) {
  const market = useMarket();
  const { data, isLoading, isError } = useGetCampaignQuery({
    key: campaignKey,
  });
  const { data: all } = useGetActiveCampaignsQuery(market);
  const c: Campaign | undefined = data?.campaign;

  if (isError) {
    return (
      <section className="custom-container py-20 text-center">
        <h1 className="ap-display text-[30px]">This offer has ended</h1>
        <Link
          href="/deals"
          className="mt-6 inline-flex h-12 items-center rounded-full bg-[#611192] px-6 text-[15px] font-semibold text-white"
        >
          See today’s deals
        </Link>
      </section>
    );
  }

  const accent = c?.theme?.accent || '#611192';
  const tint = c?.theme?.tint || '#F5EEFA';
  const left = c ? daysUntil(c.eventDate) : 0;
  const started = c ? Date.parse(c.startsAt) <= Date.now() : true;

  return (
    <div className="bg-white pb-20">
      <section
        style={{ background: `linear-gradient(180deg, ${tint} 0%, #fff 100%)` }}
      >
        <div className="custom-container py-12 sm:py-8">
          <Link
            href="/deals"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5D5866] hover:text-[#0B0112]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden /> All deals
          </Link>
          <div className="mt-5 flex items-end justify-between gap-6 md:flex-col md:items-start">
            <div className="max-w-[680px]">
              <p
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[12px] font-semibold"
                style={{ color: accent }}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                {c
                  ? `${c.greeting || c.name} · ${campaignDate(c.eventDate)}`
                  : 'Loading…'}
                {c && left > 0 ? (
                  <span className="text-[#6B6672]">
                    {' '}
                    · {left === 1 ? 'tomorrow' : `in ${left} days`}
                  </span>
                ) : null}
              </p>
              <h1 className="ap-display mt-4 text-[48px] leading-[1.05] text-[#0B0112] md:text-[40px] sm:text-[32px]">
                {c?.headline || c?.name || ' '}
              </h1>
              {c?.blurb ? (
                <p className="mt-3 text-[16px] leading-relaxed text-[#4A4452] sm:text-[14.5px]">
                  {c.blurb}
                </p>
              ) : null}
              {c?.dateNote ? (
                <p className="mt-2 text-[12.5px] text-[#8A888C]">
                  {c.dateNote}
                </p>
              ) : null}
              {!started && c ? (
                <p
                  className="mt-3 text-[13.5px] font-medium"
                  style={{ color: accent }}
                >
                  The {c.name} shop opens {campaignDate(c.startsAt)}. Here’s a
                  preview.
                </p>
              ) : null}
            </div>
            <DealAlertsToggle compact />
          </div>
        </div>
      </section>

      <section className="custom-container mt-6">
        <DealsGrid
          products={data?.products || []}
          loading={isLoading}
          sortByDiscount={false}
          empty={
            <div className="rounded-[28px] border border-dashed border-[#DCD3E2] bg-[#FCF8FE] px-6 py-16 text-center">
              <h2 className="ap-display text-[24px]">Picks are on the way</h2>
              <p className="mx-auto mt-2 max-w-[420px] text-[15px] text-[#5C5560]">
                New items are added every day. Browse the shop meanwhile.
              </p>
              <Link
                href="/product"
                className="mt-6 inline-flex h-12 items-center rounded-full bg-[#611192] px-6 text-[15px] font-semibold text-white"
              >
                Browse the shop
              </Link>
            </div>
          }
        />
      </section>

      <div className="custom-container mt-12">
        <UpcomingCampaigns
          items={(all?.upcoming || []).filter(
            (u: Campaign) => u.key !== campaignKey
          )}
        />
      </div>
    </div>
  );
}
