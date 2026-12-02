'use client';

import React from 'react';
import ContentRail from '@/components/common/product-slider/ContentRail';
import CharityCard from '@/components/common/cards/charity/CharityCard';
import { useGetCharitiesQuery } from '@/store/api/angelpageApi';
import type { CharityRecord } from '@/lib/server-api';

type Charity = CharityRecord & { charityBannerImage?: string };

/** Home: charities you can support, in the same slider as the product rails. */
export default function HomeCharitiesStrip({
  className = 'bg-[#FBF8FD]',
}: {
  className?: string;
}) {
  const { data, isLoading } = useGetCharitiesQuery({
    page: 1,
    limit: 12,
    search: '',
  });
  const charities = ((data?.charities ?? []) as Charity[]).filter(
    c => c.charityName
  );

  return (
    <ContentRail
      eyebrow="Charities"
      title="Charities you can support"
      description="Each has its own storefront. Shop what it sells, or list your items for it."
      items={charities}
      loading={isLoading}
      renderItem={(c: Charity) => <CharityCard charity={c} headingLevel="h3" />}
      renderSkeleton={() => (
        <div className="aspect-[4/5] animate-pulse rounded-[26px] bg-[#F2E8F8]" />
      )}
      viewAllHref="/charity/find-a-charity"
      viewAllLabel="Find a charity"
      className={className}
      breakpoints={{
        480: { slidesPerView: 1.6, spaceBetween: 14 },
        768: { slidesPerView: 2.4, spaceBetween: 18 },
        1100: { slidesPerView: 3, spaceBetween: 22 },
        1440: { slidesPerView: 3.3, spaceBetween: 24 },
      }}
    />
  );
}
