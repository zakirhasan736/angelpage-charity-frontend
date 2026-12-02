'use client';

import React from 'react';
import Link from 'next/link';
import { BadgeCheck, Store } from 'lucide-react';
import Image from '@/components/common/SafeImage';
import FavoriteButton from '@/components/elements/button/FavoriteButton';
import CharityMonogram from '@/components/common/CharityMonogram';
import type { CharityRecord } from '@/lib/server-api';
import { CHARITY_SHARE_PERCENT } from '@/constants/brand';

type Charity = CharityRecord & { charityBannerImage?: string };

/** Charity card used on Find a charity and the home page slider. */
export default function CharityCard({
  charity,
  headingLevel = 'h2',
}: {
  charity: Charity;
  index?: number;
  headingLevel?: 'h2' | 'h3';
}) {
  const Heading = headingLevel;
  const href = charity.storefrontId
    ? `/charity/store/${charity.storefrontId}`
    : `/charity/find-a-charity/${charity._id}`;
  const name = charity.charityName || 'Charity';
  return (
    <article className="ap-charity-card group relative flex h-full flex-col overflow-hidden rounded-[26px] bg-white ring-1 ring-[#ECE7F0] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-24px_rgba(59,5,92,0.35)] hover:ring-[#DCCBE8]">
      <div className="relative aspect-[16/9] overflow-hidden">
        {charity.charityBannerImage ? (
          <Image
            src={charity.charityBannerImage}
            alt=""
            fill
            sizes="(max-width: 767px) 92vw, (max-width: 1170px) 45vw, 380px"
            className="object-cover transition duration-700 group-hover:scale-[1.05]"
          />
        ) : (
          <CharityMonogram
            name={name}
            className="absolute inset-0 text-[110px]"
          />
        )}
        <span
          className="absolute inset-0 bg-gradient-to-t from-[#0B0112]/45 via-transparent to-transparent"
          aria-hidden
        />
        <span className="absolute top-3 right-3 z-10 rounded-full bg-white/95 shadow">
          <FavoriteButton itemId={charity._id} type="Charity" />
        </span>
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#00775F] backdrop-blur">
          <BadgeCheck className="h-3.5 w-3.5" aria-hidden /> Verified
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start gap-3">
          <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl ring-1 ring-[#EFE7F4]">
            {charity.profileImage ? (
              <Image
                src={charity.profileImage}
                alt=""
                width={48}
                height={48}
                className="h-full w-full object-cover"
              />
            ) : (
              <CharityMonogram
                name={name}
                className="h-full w-full text-[22px]"
              />
            )}
          </span>
          <div className="min-w-0">
            <Heading className="line-clamp-2 font-primary text-[19px] leading-snug text-[#0B0112] capitalize">
              <Link
                href={href}
                className="after:absolute after:inset-0 group-hover:text-[#611192]"
              >
                {name.toLowerCase()}
              </Link>
            </Heading>
            {charity.charityNumber ? (
              <p className="mt-0.5 text-[12px] text-[#8A888C]">
                Reg. no. {charity.charityNumber}
              </p>
            ) : null}
          </div>
        </div>
        <p className="mt-3 line-clamp-2 text-[14px] leading-relaxed text-[#5D5866]">
          {charity.description ||
            'Shop pre-loved items that fund this charity’s work.'}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F4ECF9] px-4 text-[13px] font-semibold text-[#611192] transition group-hover:bg-[#611192] group-hover:text-white">
            <Store className="h-4 w-4" aria-hidden />{' '}
            {charity.storefrontId ? 'Shop storefront' : 'View charity'}
          </span>
          <span className="text-[12px] font-medium text-[#8A888C]">
            Up to {CHARITY_SHARE_PERCENT}% to them
          </span>
        </div>
      </div>
    </article>
  );
}
