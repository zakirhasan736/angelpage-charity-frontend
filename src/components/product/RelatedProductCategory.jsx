'use client';

import React from 'react';
import ProductRail from '../common/product-slider/ProductRail';
import { useGetRelatedProductsQuery } from '@/store/api/angelpageApi';
import { shopHref } from '@/lib/shopUrls';

/** "You may like" on the product page: the same rail as the home page (arrows, progress). */
const RelatedCategoryProducts = ({
  secClassName,
  category,
  currentProductId,
}) => {
  const {
    data: relatedProducts = [],
    isLoading: loading,
    isError,
  } = useGetRelatedProductsQuery({ category }, { skip: !category });
  const productData = relatedProducts.filter(
    product => String(product.id || product._id) !== String(currentProductId)
  );

  // Hide the whole band when there is nothing to suggest (or it failed to load).
  if (isError || (!loading && !productData.length)) return null;

  return (
    <ProductRail
      eyebrow="More from the shop"
      title="You may like"
      products={productData}
      loading={loading}
      viewAllHref={category ? shopHref(category) : '/product'}
      className={secClassName || 'bg-[#FAF8FB]'}
    />
  );
};

export default RelatedCategoryProducts;
