'use client';
import HomeSearchHero from '@/components/banner/HomeSearchHero';
import HomeValueStrip from '@/components/homepage/HomeValueStrip';
import HomeMissionSection from '@/components/homepage/HomeMissionSection';
import HowItWorkSection from '@/components/homepage/HowItWorkSection';
import OurPlatformSection from '@/components/homepage/OurPlatformSection';
import TopCategoryProduct from '@/components/product/TopCategoryProducts';
import WomansCategoryProducts from '@/components/product/WomansCategoryProducts';
import BagsCategoryProducts from '@/components/product/BagsCategoryProducts';
import HomeCampaignBanner from '@/components/homepage/HomeCampaignBanner';
import HomeDealsRail from '@/components/homepage/HomeDealsRail';
import HomeShopByStore from '@/components/homepage/HomeShopByStore';
import PromotedProductsStrip from '@/components/product/PromotedProductsStrip';
import HomeEventsSection from '@/components/homepage/HomeEventsSection';
import HomeCharitiesStrip from '@/components/homepage/HomeCharitiesStrip';
import HomeReelsStrip from '@/components/homepage/HomeReelsStrip';
import LatestBlogsSection from '@/components/homepage/LatestBlogsSection';
import React from 'react';

const HomeLanding = () => {
  return (
    <div className="homepage-main-wrapper">
      {/* 1. search-first hero with live deals for the shopper's region */}
      <HomeSearchHero />
      {/* seasonal: Christmas, Eid, Diwali, Black Friday… for the shopper's market */}
      <HomeCampaignBanner />
      <HomeValueStrip />
      <TopCategoryProduct secClassName="" />
      <HomeDealsRail />
      <HomeShopByStore />
      <PromotedProductsStrip />
      {/* 2. browse by category, then more product rails */}
      <OurPlatformSection />
      <WomansCategoryProducts secClassName="" />
      <BagsCategoryProducts secClassName="" />
      {/* 3. how buying and selling works */}
      <HowItWorkSection />
      <HomeReelsStrip />
      {/* 4. the good it does */}
      <HomeEventsSection />
      <HomeCharitiesStrip />
      <HomeMissionSection />
      <LatestBlogsSection />
    </div>
  );
};

export default HomeLanding;
