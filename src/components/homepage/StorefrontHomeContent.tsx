'use client';
import React from 'react';
import HomeMemberBanner from '@/components/banner/HomeMemberBanner';
import OurPlatformSection from '@/components/homepage/OurPlatformSection';
import HomeReelsStrip from '@/components/homepage/HomeReelsStrip';
import HomeEventsSection from '@/components/homepage/HomeEventsSection';
import HomeCharitiesStrip from '@/components/homepage/HomeCharitiesStrip';
import LatestBlogsSection from '@/components/homepage/LatestBlogsSection';
import BagsTopCategoryProducts from '@/components/product/BagsCategoryProducts';
import GiftFeaturedCategoryProducts from '@/components/product/GiftFeatureCategoryProducts';
import PromotedProductsStrip from '@/components/product/PromotedProductsStrip';
import TopCategoryProducts from '@/components/product/TopCategoryProducts';
import WomansCategoryProducts from '@/components/product/WomansCategoryProducts';

/**
 * Signed-in home (members, charities and admins browsing): the member banner
 * with what needs you and quick actions, then products first, with community,
 * events, charities and the journal woven between the rails.
 */
const StorefrontHomeContent = () => {
  return (
    <div className="internal-homepage-main-wrapper">
      <HomeMemberBanner />
      <TopCategoryProducts secClassName="" />
      <OurPlatformSection />
      <PromotedProductsStrip />
      <HomeReelsStrip variant="member" />
      <WomansCategoryProducts secClassName="" />
      <HomeEventsSection />
      <BagsTopCategoryProducts secClassName="" />
      <HomeCharitiesStrip />
      <GiftFeaturedCategoryProducts secClassName="" />
      <LatestBlogsSection />
    </div>
  );
};

export default StorefrontHomeContent;
