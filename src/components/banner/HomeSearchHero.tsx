'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Flame, Search, Sparkles } from 'lucide-react';
import Image from '@/components/common/SafeImage';
import OriginBadge from '@/components/common/origin/OriginBadge';
import {
  useGetDealsQuery,
  useGetLatestProductsQuery,
} from '@/store/api/angelpageApi';
import { productDeal, productOrigin } from '@/lib/productOrigin';
import { affiliateLinkProps, affiliatePartner } from '@/lib/affiliate';
import { formatPrice } from '@/lib/price';
import { useMarket } from '@/lib/useMarket';
import { openShopAssistant } from '@/components/assistant/openShopAssistant';
import './home-product-hero.css';

const REGION: Record<string, { name: string; cur: string }> = {
  US: { name: 'United States', cur: 'US$' },
  GB: { name: 'United Kingdom', cur: '£' },
  CA: { name: 'Canada', cur: 'CA$' },
};

const POPULAR = [
  'Headphones',
  'Handbags',
  'Trainers',
  'Dresses',
  'Watches',
  'Home decor',
];

const STORES = [
  {
    origin: { type: 'amazon', label: 'Amazon', partner: true },
    href: '/product?origin=amazon',
  },
  {
    origin: { type: 'ebay', label: 'eBay', partner: true },
    href: '/product?origin=ebay',
  },
  {
    origin: { type: 'charity', label: 'Charity shops', partner: false },
    href: '/product?origin=charity',
  },
  {
    origin: { type: 'seller', label: 'Sellers', partner: false },
    href: '/product?origin=seller',
  },
] as const;

/** Static art when the catalogue has nothing to show yet. */
const ART = [
  {
    src: '/demo/products/demo-women-floral-wrap-midi-dress-1.webp',
    href: '/shop/women',
    name: 'Women',
  },
  {
    src: '/demo/products/demo-bags-leather-crossbody-bag-1.webp',
    href: '/shop/bags',
    name: 'Bags',
  },
  {
    src: '/demo/products/demo-jewellery-gold-hoop-earrings-1.webp',
    href: '/shop/jewellery',
    name: 'Jewellery',
  },
  {
    src: '/demo/products/demo-homeware-matte-ceramic-vases-pair-1.webp',
    href: '/shop/homeware',
    name: 'Homeware',
  },
];

type P = Record<string, any>;

function DealTile({ p, priority }: { p: P; priority?: boolean }) {
  const d = productDeal(p);
  const o = productOrigin(p);
  const partner = affiliatePartner(p);
  const link = partner
    ? affiliateLinkProps(partner, String(p._id))
    : { href: `/product/${p.slug || p._id}` };
  return (
    <Link
      {...link}
      className="ap-hero-deal group flex min-w-0 flex-col rounded-[20px] bg-white p-2.5 ring-1 ring-[#EFE7F4] transition hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(59,5,92,0.12)]"
    >
      <span className="relative block aspect-square overflow-hidden rounded-[14px] bg-[#F5F0F8]">
        {p.images?.[0]?.url ? (
          <Image
            src={p.images[0].url}
            alt={p.name || ''}
            fill
            priority={priority}
            sizes="(max-width: 767px) 45vw, 220px"
            className="object-cover transition duration-500 group-hover:scale-[1.05]"
          />
        ) : null}
        {d ? (
          <span className="absolute top-2 left-2 rounded-full bg-[#C8102E] px-2 py-0.5 text-[11px] font-bold text-white">
            −{d.percentOff}%
          </span>
        ) : null}
      </span>
      <span className="mt-2 flex items-center justify-between gap-2">
        <OriginBadge origin={o} />
      </span>
      <span className="mt-1 line-clamp-1 text-[13px] font-medium text-[#0B0112]">
        {p.name}
      </span>
      <span className="mt-0.5 flex items-baseline gap-1.5">
        <span
          className={`text-[15px] font-bold ${d ? 'text-[#C8102E]' : 'text-[#0B0112]'}`}
        >
          {formatPrice(p.price, p.currency)}
        </span>
        {d ? (
          <s className="text-[11.5px] text-[#8A888C]">
            {formatPrice(d.wasPrice, p.currency)}
          </s>
        ) : null}
      </span>
    </Link>
  );
}

/**
 * Homepage hero: search first. One box searches every source (Angelpage
 * sellers, charity shops, Amazon, eBay, other stores) in the shopper's region;
 * live deals on the right; the AI shopper one tap away.
 */
export default function HomeSearchHero() {
  const router = useRouter();
  const market = useMarket() || 'US';
  const region = REGION[market] || REGION.US;
  const [q, setQ] = useState('');
  const { data: deals = [] } = useGetDealsQuery({ limit: 4 });
  const { data: latest = [] } = useGetLatestProductsQuery(undefined, {
    skip: deals.length >= 4,
  });
  const tiles: P[] = [
    ...deals,
    ...latest.filter((l: P) => !deals.some((d: P) => d._id === l._id)),
  ].slice(0, 4);

  const go = (term: string) => {
    const t = term.trim();
    router.push(t ? `/product?q=${encodeURIComponent(t)}` : '/product');
  };

  return (
    <section className="ap-product-hero relative overflow-hidden">
      <div className="custom-container relative z-[1] grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-center gap-12 py-14 lg:gap-8 md:grid-cols-1 md:gap-8 md:py-9 sm:py-6">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[12px] font-semibold text-[#611192] ring-1 ring-[#E9DDF1]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#611192] opacity-50 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#611192]" />
            </span>
            {region.name} shop · prices in {region.cur}
          </p>
          <h1 className="ap-display mt-5 text-[60px] leading-[1.03] tracking-[-0.01em] text-[#0B0112] lg:text-[50px] md:text-[44px] sm:mt-4 sm:text-[36px]">
            Find it for less,
            <br />
            <span className="ap-hero-accent">wherever it’s sold.</span>
          </h1>
          <p className="mt-5 max-w-[520px] text-[17px] leading-relaxed text-[#4A4452] sm:mt-3 sm:text-[15px]">
            Search new and pre-loved fashion, tech and home from Amazon, eBay,
            independent sellers and charity shops. Compare prices, catch deals
            and buy where it suits you.
          </p>

          <form
            role="search"
            onSubmit={e => {
              e.preventDefault();
              go(q);
            }}
            className="mt-7 flex max-w-[560px] items-center gap-2 rounded-full bg-white p-1.5 pl-5 shadow-[0_14px_40px_rgba(59,5,92,0.12)] ring-1 ring-[#E6DCEC] focus-within:ring-2 focus-within:ring-[#611192] sm:mt-5"
          >
            <Search className="h-5 w-5 shrink-0 text-[#8A888C]" aria-hidden />
            <label htmlFor="hero-search" className="sr-only">
              Search products
            </label>
            <input
              id="hero-search"
              type="search"
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Search headphones, handbags, trainers…"
              className="ap-hero-search h-12 min-w-0 flex-1 bg-transparent text-[16px] text-[#0B0112] outline-none placeholder:text-[#9A95A0] sm:text-[15px]"
            />
            <button
              type="submit"
              className="ap-hero-btn ap-hero-btn--primary h-12! shrink-0 px-6! sm:px-4!"
            >
              Search
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-[13px] sm:flex-nowrap sm:overflow-x-auto sm:pb-1 sm:[scrollbar-width:none]">
            <span className="shrink-0 text-[#8A888C]">Popular:</span>
            {POPULAR.map(t => (
              <button
                key={t}
                type="button"
                onClick={() => go(t)}
                className="h-8 shrink-0 rounded-full bg-white px-3 font-medium text-[#2A2730] ring-1 ring-[#E6DEEC] transition hover:text-[#611192] hover:ring-[#611192]"
              >
                {t}
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-5">
            <button
              type="button"
              onClick={() => openShopAssistant()}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#0B0112] px-5 text-[14px] font-semibold text-white transition hover:bg-[#2A1838]"
            >
              <Sparkles className="h-4 w-4" aria-hidden /> Ask the AI shopper
            </button>
            <Link
              href="/deals"
              className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-[14px] font-semibold text-[#C8102E] hover:bg-white"
            >
              <Flame className="h-4 w-4" aria-hidden /> Today’s deals{' '}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-2 sm:mt-5">
            <span className="mr-1 text-[12px] font-semibold tracking-[0.14em] text-[#8A888C] uppercase">
              Shop from
            </span>
            {STORES.map(s => (
              <Link
                key={s.href}
                href={s.href}
                className="transition hover:-translate-y-0.5"
              >
                <OriginBadge origin={s.origin as never} size="md" />
              </Link>
            ))}
          </div>
        </div>

        <div className="min-w-0">
          <div className="rounded-[28px] bg-white/70 p-4 ring-1 ring-[#EFE7F4] backdrop-blur sm:rounded-[22px] sm:p-3">
            <div className="mb-3 flex items-center justify-between px-1">
              <p className="flex items-center gap-1.5 text-[13px] font-semibold text-[#0B0112]">
                <Flame className="h-4 w-4 text-[#C8102E]" aria-hidden />
                {deals.length ? 'Top deals right now' : 'Just in'}
              </p>
              <Link
                href={deals.length ? '/deals' : '/product'}
                className="text-[13px] font-semibold text-[#611192] hover:underline"
              >
                See all
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-2.5">
              {tiles.length
                ? tiles.map((p, i) => (
                    <DealTile key={String(p._id)} p={p} priority={i < 2} />
                  ))
                : ART.map((a, i) => (
                    <Link
                      key={a.href}
                      href={a.href}
                      className="group relative block aspect-[4/5] overflow-hidden rounded-[20px] bg-[#F5F0F8]"
                    >
                      <Image
                        src={a.src}
                        alt=""
                        fill
                        priority={i < 2}
                        sizes="(max-width: 767px) 45vw, 260px"
                        className="object-cover transition duration-500 group-hover:scale-[1.05]"
                      />
                      <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/95 px-3 py-1 text-[12.5px] font-semibold text-[#0B0112]">
                        {a.name}
                      </span>
                    </Link>
                  ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
