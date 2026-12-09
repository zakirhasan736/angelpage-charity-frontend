'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Flame } from 'lucide-react';
import {
  useGetActiveCampaignsQuery,
  useGetDealsQuery,
} from '@/store/api/angelpageApi';
import { useMarket } from '@/lib/useMarket';
import DealAlertsToggle from '@/components/alerts/DealAlertsToggle';
import {
  type Campaign,
  UpcomingCampaigns,
  campaignDate,
} from '@/components/homepage/HomeCampaignBanner';
import DealsGrid from './DealsGrid';

export default function DealsPage() {
  const market = useMarket();
  const { data: campaigns } = useGetActiveCampaignsQuery(market);
  const { data: deals = [], isLoading } = useGetDealsQuery({ limit: 200 });
  const live: Campaign[] = campaigns?.live || [];

  return (
    <div className="bg-white pb-20">
      <section className="border-b border-[#EEEAF0] bg-[linear-gradient(180deg,#FBF6FE_0%,#fff_100%)]">
        <div className="custom-container flex items-end justify-between gap-6 py-12 md:flex-col md:items-start sm:py-8">
          <div className="max-w-[640px]">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-[#C8102E] ring-1 ring-[#F5D0D6]">
              <Flame className="h-3.5 w-3.5" aria-hidden /> Deals and offers
            </p>
            <h1 className="ap-display mt-4 text-[48px] leading-[1.05] text-[#0B0112] md:text-[40px] sm:text-[32px]">
              Today’s best deals
            </h1>
            <p className="mt-3 text-[16px] leading-relaxed text-[#4A4452] sm:text-[14.5px]">
              Price drops from Angelpage sellers and charity shops, plus offers
              from Amazon, eBay and other stores. Each item shows who sells it
              and where you pay.
            </p>
          </div>
          <div className="flex flex-col items-end gap-2 md:items-start">
            <DealAlertsToggle />
            <p className="text-[12px] text-[#8A888C]">
              Price drops and seasonal offers, in the app and on your phone.
            </p>
          </div>
        </div>
      </section>

      {live.length ? (
        <section className="custom-container mt-8">
          <ul className="grid grid-cols-3 gap-4 md:grid-cols-2 sm:grid-cols-1">
            {live.map(c => (
              <li key={c.key}>
                <Link
                  href={`/deals/${c.key}`}
                  className="group flex h-full flex-col justify-between rounded-[22px] p-5 ring-1 transition hover:-translate-y-0.5"
                  style={{
                    background: c.theme?.tint || '#F5EEFA',
                    ['--tw-ring-color' as string]: `${c.theme?.accent || '#611192'}33`,
                  }}
                >
                  <span>
                    <span
                      className="text-[12px] font-semibold"
                      style={{ color: c.theme?.accent }}
                    >
                      {c.greeting || c.name} · {campaignDate(c.eventDate)}
                    </span>
                    <span className="mt-1 block text-[19px] leading-snug font-semibold text-[#0B0112]">
                      {c.headline || c.name}
                    </span>
                  </span>
                  <span
                    className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold"
                    style={{ color: c.theme?.accent }}
                  >
                    Shop {c.name}{' '}
                    <ArrowRight
                      className="h-4 w-4 transition group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="custom-container mt-6">
        <UpcomingCampaigns items={campaigns?.upcoming || []} />
      </div>

      <section className="custom-container mt-8">
        <DealsGrid
          products={deals}
          loading={isLoading}
          empty={
            <div className="rounded-[28px] border border-dashed border-[#DCD3E2] bg-[#FCF8FE] px-6 py-16 text-center">
              <h2 className="ap-display text-[24px]">No deals right now</h2>
              <p className="mx-auto mt-2 max-w-[420px] text-[15px] text-[#5C5560]">
                Turn on deal alerts and we’ll tell you when prices drop.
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
    </div>
  );
}
