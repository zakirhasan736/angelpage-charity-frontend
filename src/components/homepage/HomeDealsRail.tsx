'use client';

import React from 'react';
import ProductRail from '@/components/common/product-slider/ProductRail';
import { useGetDealsQuery } from '@/store/api/angelpageApi';

/** Price drops and "was" prices from sellers and partner stores; hidden when there are none. */
export default function HomeDealsRail({
  secClassName = 'bg-white',
}: {
  secClassName?: string;
}) {
  const { data = [], isLoading } = useGetDealsQuery({ limit: 16 });
  return (
    <ProductRail
      id="deals"
      eyebrow="Price drops"
      title="Today’s deals"
      description="Recently reduced items and store offers, biggest savings first."
      products={data}
      loading={isLoading}
      viewAllHref="/deals"
      viewAllLabel="All deals"
      className={secClassName}
    />
  );
}
