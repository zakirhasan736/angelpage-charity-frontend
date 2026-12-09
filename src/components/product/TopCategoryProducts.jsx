'use client';

import React from 'react';
import ProductRail from '../common/product-slider/ProductRail';
import { useGetLatestProductsQuery } from '@/store/api/angelpageApi';

const TopCategoryProducts = ({ secClassName }) => {
  const { data = [], isLoading, isError } = useGetLatestProductsQuery();

  return (
    <ProductRail
      eyebrow="Just listed"
      title="New in today"
      description="The latest finds from stores and sellers, new and pre-loved."
      products={data}
      loading={isLoading}
      error={isError ? 'We could not load these items right now.' : null}
      viewAllHref="/product"
      className={secClassName || 'bg-white'}
    />
  );
};

export default TopCategoryProducts;
