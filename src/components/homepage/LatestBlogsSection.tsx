'use client';

import React from 'react';
import ContentRail from '../common/product-slider/ContentRail';
import { BlogCard } from '../common/cards/blog/blogCards';
import { blogData as staticBlogData } from '@/libs/blogs';
import { mapBlogToCard } from '@/lib/server-api';
import { useGetBlogPostsQuery } from '@/store/api/angelpageApi';

/** Home: latest journal posts in the same slider as the product rails. */
const LatestBlogsSection = ({ secClassName }: { secClassName?: string }) => {
  const { data: posts, isLoading } = useGetBlogPostsQuery({ limit: 8 });
  const cards =
    posts && posts.length > 0
      ? posts.map(mapBlogToCard)
      : staticBlogData.slice(0, 6);

  return (
    <ContentRail
      eyebrow="The journal"
      title="Stories, guides and good news"
      description="How pre-loved shopping funds real causes, from the people who make it happen."
      items={cards}
      loading={isLoading && !cards.length}
      getKey={(b: { id: string }) => b.id}
      renderItem={(b: Parameters<typeof BlogCard>[0]['blog']) => (
        <BlogCard blog={b} />
      )}
      viewAllHref="/blog"
      viewAllLabel="All stories"
      className={secClassName || 'bg-white'}
      breakpoints={{
        480: { slidesPerView: 1.5, spaceBetween: 14 },
        768: { slidesPerView: 2.2, spaceBetween: 18 },
        1100: { slidesPerView: 3, spaceBetween: 24 },
        1440: { slidesPerView: 3.2, spaceBetween: 28 },
      }}
    />
  );
};

export default LatestBlogsSection;
