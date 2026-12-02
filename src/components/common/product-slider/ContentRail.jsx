'use client';

import React from 'react';
import Link from 'next/link';
import { Swiper, SwiperSlide } from 'swiper/react';
import { A11y, Autoplay, Keyboard } from 'swiper/modules';
import 'swiper/css';
import { ArrowUpRight } from 'lucide-react';
import SectionHeading from './SectionHeading';
import { RailArrows, useRailState } from './ProductRail';

const DEFAULT_BREAKPOINTS = {
  480: { slidesPerView: 2.15, spaceBetween: 14 },
  768: { slidesPerView: 3, spaceBetween: 18 },
  1100: { slidesPerView: 4, spaceBetween: 20 },
  1440: { slidesPerView: 4.4, spaceBetween: 24 },
};

/**
 * The home page slider, for any kind of card: heading with "View all" and
 * round arrows, a Swiper that peeks the next card, and a progress bar.
 * Products, charities, events and blog posts all use this so they move the
 * same way.
 *
 * @param {{
 *   eyebrow?: string, title: any, description?: any, items?: any[],
 *   renderItem: (item: any, index: number) => any, getKey?: (item: any, index: number) => any,
 *   renderSkeleton?: (index: number) => any, loading?: boolean, error?: string | null,
 *   viewAllHref?: string, viewAllLabel?: string, className?: string, slidesPerView?: number,
 *   breakpoints?: Record<number, { slidesPerView: number, spaceBetween: number }>,
 *   autoplay?: boolean, id?: string, headerExtra?: any
 * }} props
 */
const ContentRail = ({
  eyebrow,
  title,
  description,
  items = [],
  renderItem,
  getKey = (item, i) => item?._id || item?.id || i,
  renderSkeleton,
  loading = false,
  error = null,
  viewAllHref,
  viewAllLabel = 'View all',
  className = 'bg-white',
  slidesPerView = 1.6,
  breakpoints = DEFAULT_BREAKPOINTS,
  autoplay = false,
  id,
  headerExtra = null,
}) => {
  const { swiper, setSwiper, state, sync } = useRailState();

  if (!loading && !error && items.length === 0) return null;
  const list = loading ? Array.from({ length: 5 }) : items;

  return (
    <section className={`ap-section overflow-hidden ${className}`} id={id}>
      <div className="custom-container">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          actions={
            <>
              {viewAllHref ? (
                <Link
                  href={viewAllHref}
                  className="group inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium text-[#611192] transition hover:bg-[#FCF2FF] max-[767px]:hidden"
                >
                  {viewAllLabel}
                  <ArrowUpRight
                    className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden
                  />
                </Link>
              ) : null}
              <div className="max-[767px]:hidden">
                <RailArrows
                  swiper={swiper}
                  state={state}
                  label={typeof title === 'string' ? title : 'items'}
                />
              </div>
            </>
          }
        />
        {headerExtra}

        {error ? (
          <p className="mt-8 rounded-2xl bg-[#FFF1F4] px-5 py-4 text-sm text-[#B0002A]">
            {error}
          </p>
        ) : (
          <div className="mt-9 max-[767px]:mt-6 max-[767px]:-mr-4">
            <Swiper
              key={items.length}
              modules={[A11y, Keyboard, Autoplay]}
              onSwiper={s => {
                setSwiper(s);
                sync(s);
              }}
              onSlideChange={sync}
              onProgress={sync}
              onResize={sync}
              keyboard={{ enabled: true, onlyInViewport: true }}
              autoplay={
                autoplay && !loading
                  ? {
                      delay: 5000,
                      disableOnInteraction: true,
                      pauseOnMouseEnter: true,
                    }
                  : false
              }
              spaceBetween={16}
              slidesPerView={slidesPerView}
              breakpoints={breakpoints}
              className="overflow-visible! max-[767px]:pr-4"
            >
              {list.map((item, index) => (
                <SwiperSlide
                  key={loading ? `sk-${index}` : getKey(item, index)}
                  className="h-auto!"
                >
                  {loading ? (
                    renderSkeleton ? (
                      renderSkeleton(index)
                    ) : (
                      <div className="aspect-[4/5] animate-pulse rounded-[22px] bg-[#F2E8F8]" />
                    )
                  ) : (
                    renderItem(item, index)
                  )}
                </SwiperSlide>
              ))}
            </Swiper>

            <div className="mt-8 flex items-center gap-6 max-[767px]:mt-6 max-[767px]:pr-4">
              <div className="ap-progress flex-1">
                <span
                  style={{
                    width: `${Math.max(12, Math.round(state.progress * 100))}%`,
                  }}
                />
              </div>
              {viewAllHref ? (
                <Link
                  href={viewAllHref}
                  className="hidden items-center gap-1.5 text-sm font-medium text-[#611192] max-[767px]:inline-flex"
                >
                  {viewAllLabel}
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default ContentRail;
