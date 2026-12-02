'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import {
  ArrowRight,
  BadgeCheck,
  HeartHandshake,
  PlusCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Image from '@/components/common/SafeImage';
import { useGetLatestProductsQuery } from '@/store/api/angelpageApi';
import { formatMarketMoney } from '@/lib/marketPreference';
import { useLocale } from '@/i18n/LocaleProvider';
import './home-product-hero.css';

type HeroProduct = {
  _id?: string;
  slug?: string;
  name?: string;
  brand?: string;
  price?: number;
  charityProfit?: number;
  images?: Array<string | { url?: string }>;
  charity?: { charityName?: string };
  selectedCharityName?: string;
};

const CHIPS = [
  { label: 'Women', href: '/shop/women' },
  { label: 'Men', href: '/shop/men' },
  { label: 'Bags', href: '/shop/bags' },
  { label: 'Homeware', href: '/shop/homeware' },
  { label: 'Jewellery', href: '/shop/jewellery' },
  { label: 'Books', href: '/shop/books' },
];

const imgOf = (p: HeroProduct) => {
  const first = p.images?.[0];
  return (
    (typeof first === 'string' ? first : first?.url) ||
    '/images/products/card-placeholder-image.webp'
  );
};
const charityOf = (p: HeroProduct) =>
  p.charity?.charityName || p.selectedCharityName || 'charity';
const toCharity = (p: HeroProduct) =>
  Number(p.charityProfit) ||
  Math.round((Number(p.price) || 0) * 0.9 * 100) / 100;

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

function Tile({
  p,
  money,
  big = false,
  priority = false,
}: {
  p: HeroProduct;
  money: (n: number) => string;
  big?: boolean;
  priority?: boolean;
}) {
  return (
    <Link
      href={`/product/${p.slug || p._id}`}
      className={`ap-hero-tile group relative block overflow-hidden rounded-[26px] bg-[#EFE7F4] ${big ? 'row-span-2' : ''}`}
    >
      <Image
        src={imgOf(p)}
        alt={p.name || ''}
        fill
        priority={priority}
        sizes={
          big
            ? '(max-width: 991px) 70vw, 340px'
            : '(max-width: 991px) 45vw, 220px'
        }
        className="object-cover transition duration-500 group-hover:scale-[1.04]"
      />
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
      <span className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
        <span className="min-w-0 text-white">
          {p.brand ? (
            <span
              className={`block truncate font-medium uppercase tracking-[0.12em] ${big ? 'text-[11px] text-white/75' : 'text-[11px] text-white/90'}`}
            >
              {p.brand}
            </span>
          ) : null}
          <span
            className={`block truncate font-semibold ${big ? 'text-[16px]' : 'ap-hero-tile__name text-[13px]'}`}
          >
            {p.name}
          </span>
        </span>
        <span className="shrink-0 rounded-full bg-white px-3 py-1 text-[13px] font-bold text-[#0B0112]">
          {money(Number(p.price) || 0)}
        </span>
      </span>
      <span className="absolute left-3 top-3 inline-flex max-w-[calc(100%-24px)] items-center gap-1 truncate rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#611192] backdrop-blur">
        <HeartHandshake className="h-3.5 w-3.5 shrink-0" aria-hidden />
        <span className="truncate">{money(toCharity(p))} to charity</span>
      </span>
    </Link>
  );
}

/**
 * Homepage hero that leads with real listings: copy and category shortcuts on
 * the left, a mosaic of the latest items (price + charity share) on the right.
 * `member` swaps the copy for a greeting and quick actions.
 */
export default function HomeProductHero({
  variant = 'guest',
}: {
  variant?: 'guest' | 'member';
}) {
  const { locale } = useLocale();
  const money = (n: number) => formatMarketMoney(n, locale as 'en' | 'fr');
  const { data: session } = useSession() || {};
  const { data = [], isLoading } = useGetLatestProductsQuery(undefined);
  const products = useMemo(
    () =>
      (data as HeroProduct[]).filter(p => p && (p.slug || p._id)).slice(0, 9),
    [data]
  );
  const mosaic = products.slice(0, 5);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (products.length < 2) return;
    const reduce = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reduce) return;
    const t = setInterval(() => setTick(x => x + 1), 3800);
    return () => clearInterval(t);
  }, [products.length]);

  const sold = products.length ? products[(tick + 2) % products.length] : null;
  const firstName = (session?.user?.name || '').split(' ')[0];
  const isMember = variant === 'member';

  return (
    <section className="ap-product-hero relative overflow-hidden">
      <div className="custom-container relative z-[1] grid grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)] items-center gap-12 py-14 lg:gap-8 md:grid-cols-1 md:py-8 sm:gap-6 sm:py-6">
        {/* copy */}
        <div className="min-w-0">
          {isMember ? (
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[12px] font-semibold text-[#611192] ring-1 ring-[#E9DDF1]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden /> {greeting()}
              {firstName ? `, ${firstName}` : ''}
            </p>
          ) : (
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[12px] font-semibold text-[#611192] ring-1 ring-[#E9DDF1]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#611192] opacity-50 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#611192]" />
              </span>
              New pre-loved finds every day
            </p>
          )}

          <h1 className="ap-display mt-5 text-[60px] leading-[1.04] tracking-[-0.01em] text-[#0B0112] lg:text-[50px] md:text-[44px] sm:mt-4 sm:text-[36px]">
            {isMember ? (
              <>
                Fresh finds,
                <br />
                <span className="ap-hero-accent">picked for good.</span>
              </>
            ) : (
              <>
                Pre-loved finds that
                <br />
                <span className="ap-hero-accent">fund real causes.</span>
              </>
            )}
          </h1>
          <p className="mt-5 max-w-[500px] text-[17px] leading-relaxed text-[#4A4452] sm:mt-3 sm:text-[15px]">
            {isMember
              ? 'New listings from sellers and charities near you. Every item shows exactly how much of its price goes to charity.'
              : 'Shop clothes, bags and homeware from sellers and charities. Up to 90% of every price goes to the cause on the tag.'}
          </p>

          <div className="mt-7 flex flex-wrap gap-3 sm:mt-5">
            <Link href="/product" className="ap-hero-btn ap-hero-btn--primary">
              Shop all items <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link href="/product/post-product" className="ap-hero-btn">
              <PlusCircle className="h-4 w-4" aria-hidden />{' '}
              {isMember ? 'Sell an item' : 'Start selling'}
            </Link>
          </div>

          <nav aria-label="Popular categories" className="mt-7 sm:mt-5">
            <ul className="flex flex-wrap gap-2 sm:flex-nowrap sm:overflow-x-auto sm:pb-1 sm:[scrollbar-width:none]">
              {CHIPS.map(c => (
                <li key={c.href} className="shrink-0">
                  <Link
                    href={c.href}
                    className="inline-flex h-9 items-center rounded-full bg-white px-4 text-[13px] font-medium text-[#2A2730] ring-1 ring-[#E6DEEC] transition hover:text-[#611192] hover:ring-[#611192]"
                  >
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {!isMember && (
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-[#5D5866] sm:hidden">
              <li className="inline-flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-[#611192]" aria-hidden />{' '}
                Verified charities
              </li>
              <li className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#611192]" aria-hidden />{' '}
                Payment held until delivery
              </li>
            </ul>
          )}
        </div>

        {/* product mosaic */}
        <div className="relative min-w-0">
          {isLoading && !mosaic.length ? (
            <div className="ap-hero-mosaic" aria-hidden>
              {Array.from({ length: 5 }).map((_, i) => (
                <span
                  key={i}
                  className={`animate-pulse rounded-[26px] bg-[#EDE5F2] ${i === 0 ? 'row-span-2' : ''}`}
                />
              ))}
            </div>
          ) : mosaic.length ? (
            <div className="ap-hero-mosaic">
              {mosaic.map((p, i) => (
                <Tile
                  key={p._id || p.slug}
                  p={p}
                  money={money}
                  big={i === 0}
                  priority={i < 2}
                />
              ))}
            </div>
          ) : null}

          {sold ? (
            <div className="ap-hero-ticker absolute -bottom-5 -left-6 z-[2] flex w-[290px] items-center gap-3 rounded-[20px] bg-white p-3 pr-4 shadow-[0_20px_50px_-20px_rgba(59,5,92,0.45)] ring-1 ring-[#EFE7F4] md:left-3 sm:hidden">
              <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl bg-[#F2E8F8]">
                <Image
                  key={sold._id || sold.slug}
                  src={imgOf(sold)}
                  alt=""
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </span>
              <span key={tick} className="ap-hero-ticker__text min-w-0">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#00775F]">
                  Supporting
                </span>
                <span className="block truncate text-[14px] font-semibold text-[#0B0112]">
                  {charityOf(sold)}
                </span>
                <span className="block truncate text-[12px] text-[#6B6573]">
                  {money(toCharity(sold))} from {sold.name}
                </span>
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
