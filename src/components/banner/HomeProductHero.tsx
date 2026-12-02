'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  HeartHandshake,
  PlusCircle,
  ShieldCheck,
} from 'lucide-react';
import Image from '@/components/common/SafeImage';
import { CHARITY_SHARE_PERCENT } from '@/constants/brand';
import './home-product-hero.css';

const CHIPS = [
  { label: 'Women', href: '/shop/women' },
  { label: 'Men', href: '/shop/men' },
  { label: 'Bags', href: '/shop/bags' },
  { label: 'Homeware', href: '/shop/homeware' },
  { label: 'Jewellery', href: '/shop/jewellery' },
  { label: 'Books', href: '/shop/books' },
];

/**
 * Curated product photography for the hero. Fixed images (not the latest
 * listings) so the first screen always looks considered; each frame links to
 * its category.
 */
const ART = {
  dress: {
    src: '/demo/products/demo-women-floral-wrap-midi-dress-1.webp',
    href: '/shop/women',
    name: 'Floral wrap midi dress',
    price: 48,
  },
  bag: {
    src: '/demo/products/demo-bags-leather-crossbody-bag-1.webp',
    href: '/shop/bags',
    name: 'Leather crossbody bag',
    price: 65,
  },
  hoops: {
    src: '/demo/products/demo-jewellery-gold-hoop-earrings-1.webp',
    href: '/shop/jewellery',
    name: 'Gold hoop earrings',
  },
  vases: {
    src: '/demo/products/demo-homeware-matte-ceramic-vases-pair-1.webp',
    href: '/shop/homeware',
    name: 'Ceramic vases',
  },
};
const usd = (n: number) => `$${n % 1 ? n.toFixed(2) : n}`;
const share = (n: number) =>
  `$${(Math.round(n * CHARITY_SHARE_PERCENT) / 100).toFixed(2)}`;

function Frame({
  art,
  className,
  sizes,
  priority = false,
  children,
}: {
  art: { src: string; href: string; name: string };
  className: string;
  sizes: string;
  priority?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <Link
      href={art.href}
      aria-label={`Shop ${art.name.toLowerCase()} and more`}
      className={`ap-art group absolute block overflow-hidden ${className}`}
    >
      <Image
        src={art.src}
        alt=""
        fill
        priority={priority}
        sizes={sizes}
        className="object-cover transition duration-700 ease-out group-hover:scale-[1.05]"
      />
      {children}
    </Link>
  );
}

/** Guest homepage hero: short pitch on the left, curated product art on the right. */
export default function HomeProductHero() {
  return (
    <section className="ap-product-hero relative overflow-hidden">
      <div className="custom-container relative z-[1] grid grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] items-center gap-12 py-14 lg:gap-6 md:grid-cols-1 md:gap-8 md:py-8 sm:py-6">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[12px] font-semibold text-[#611192] ring-1 ring-[#E9DDF1]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#611192] opacity-50 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#611192]" />
            </span>
            The charity marketplace
          </p>
          <h1 className="ap-display mt-5 text-[62px] leading-[1.03] tracking-[-0.01em] text-[#0B0112] lg:text-[50px] md:text-[44px] sm:mt-4 sm:text-[36px]">
            Pre-loved finds,
            <br />
            <span className="ap-hero-accent">real good done.</span>
          </h1>
          <p className="mt-5 max-w-[480px] text-[17px] leading-relaxed text-[#4A4452] sm:mt-3 sm:text-[15px]">
            Clothes, bags and homeware from sellers and charities. Up to{' '}
            {CHARITY_SHARE_PERCENT}% of every price goes to the cause on the
            tag.
          </p>
          <div className="mt-7 flex flex-wrap gap-3 sm:mt-5">
            <Link href="/product" className="ap-hero-btn ap-hero-btn--primary">
              Shop all items <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link href="/product/post-product" className="ap-hero-btn">
              <PlusCircle className="h-4 w-4" aria-hidden /> Start selling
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
        </div>

        <div className="ap-art-stage relative mx-auto w-full max-w-[600px]">
          <span className="ap-art-ring" aria-hidden />
          <Frame
            art={ART.dress}
            className="ap-art--arch left-[4%] top-[8%] h-[84%] w-[48%]"
            sizes="(max-width: 991px) 48vw, 290px"
            priority
          >
            <span className="ap-tag absolute inset-x-3 bottom-3">
              <span className="block truncate text-[13px] font-semibold text-[#0B0112]">
                {ART.dress.name}
              </span>
              <span className="mt-0.5 flex flex-wrap items-center justify-between gap-x-2 text-[12px]">
                <span className="font-bold text-[#0B0112]">
                  {usd(ART.dress.price)}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#611192]">
                  <HeartHandshake className="h-3.5 w-3.5" aria-hidden />{' '}
                  {share(ART.dress.price)} to charity
                </span>
              </span>
            </span>
          </Frame>
          <Frame
            art={ART.bag}
            className="ap-art--arch top-0 right-[4%] h-[52%] w-[40%]"
            sizes="(max-width: 991px) 40vw, 240px"
            priority
          >
            <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[12px] font-bold text-[#0B0112] shadow-sm backdrop-blur">
              {usd(ART.bag.price)}
            </span>
          </Frame>
          <Frame
            art={ART.hoops}
            className="ap-art--circle right-[19%] bottom-0 h-[26%] w-[26%]"
            sizes="150px"
          />
          <Frame
            art={ART.vases}
            className="ap-art--pill right-0 bottom-[12%] h-[30%] w-[20%]"
            sizes="120px"
          />
          <div
            className="ap-seal absolute top-[2%] left-[40%] h-[108px] w-[108px] lg:h-[92px] lg:w-[92px] sm:h-[84px] sm:w-[84px]"
            aria-hidden
          >
            <svg viewBox="0 0 100 100" className="ap-seal__ring h-full w-full">
              <defs>
                <path
                  id="ap-seal-path"
                  d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0"
                />
              </defs>
              <text className="fill-[#3B055C] text-[10.5px] font-semibold tracking-[0.18em] uppercase">
                <textPath href="#ap-seal-path">
                  Shop · Give · Repeat · Shop · Give · Repeat ·
                </textPath>
              </text>
            </svg>
            <span className="absolute inset-[24%] flex flex-col items-center justify-center rounded-full bg-[#611192] text-white">
              <span className="font-primary text-[18px] leading-none lg:text-[15px] sm:text-[14px]">
                {CHARITY_SHARE_PERCENT}%
              </span>
              <span className="mt-0.5 text-[7px] font-semibold tracking-[0.1em] uppercase lg:text-[6px]">
                to charity
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
