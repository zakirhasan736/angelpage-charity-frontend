'use client';
import HomeProductHero from '@/components/banner/HomeProductHero';
import HomeValueStrip from '@/components/homepage/HomeValueStrip';
import HomeMissionSection from '@/components/homepage/HomeMissionSection';
import HowItWorkSection from '@/components/homepage/HowItWorkSection';
import OurPlatformSection from '@/components/homepage/OurPlatformSection';
import TopCategoryProduct from '@/components/product/TopCategoryProducts';
import WomansCategoryProducts from '@/components/product/WomansCategoryProducts';
import PromotedProductsStrip from '@/components/product/PromotedProductsStrip';
import HomeEventsSection from '@/components/homepage/HomeEventsSection';
import HomeCharitiesStrip from '@/components/homepage/HomeCharitiesStrip';
import HomeReelsStrip from '@/components/homepage/HomeReelsStrip';
import LatestBlogsSection from '@/components/homepage/LatestBlogsSection';
import React from 'react';

const HomeLanding = () => {
  return (
    <div className="homepage-main-wrapper">
      {/* 1. products first: the hero is a mosaic of real listings */}
      <HomeProductHero />
      <HomeValueStrip />
      <TopCategoryProduct secClassName="" />
      {/* 2. browse by category */}
      <OurPlatformSection />
      <PromotedProductsStrip />
      {/* 3. how it works and real impact */}
      <HowItWorkSection />
      <HomeReelsStrip />
      <WomansCategoryProducts secClassName="" />
      {/* 5. who it helps */}
      <HomeEventsSection />
      <HomeCharitiesStrip />
      <HomeMissionSection />
      <LatestBlogsSection />
    </div>
  );
};

export default HomeLanding;
