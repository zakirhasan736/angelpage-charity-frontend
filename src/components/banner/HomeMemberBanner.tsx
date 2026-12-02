'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useSelector } from 'react-redux';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ClipboardCheck,
  HandCoins,
  Heart,
  Inbox,
  LayoutDashboard,
  type LucideIcon,
  Megaphone,
  Package,
  PlusCircle,
  Search,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useDashboardOverview } from '@/hooks/useDashboardOverview';
import { getAccountPathForRole } from '@/utils/navigationPaths';
import { isAdminRole } from '@/constants/adminPanels';
import { formatMoney } from '@/lib/money';
import './home-member-banner.css';

type Nudge = { icon: LucideIcon; text: string; href: string; cta: string };
type Action = {
  label: string;
  href: string;
  icon: LucideIcon;
  primary?: boolean;
};

const SLIDES = [
  {
    imageSrc: '/images/home/home-banner-modal-1.jpg',
    eyebrow: 'Clear out, give back',
    title: 'List an item in minutes and choose your charity split',
    cta: 'Sell an item',
    href: '/product/post-product',
  },
  {
    imageSrc: '/images/home/home-banner-modal-3.jpg',
    eyebrow: 'Shop for good',
    title: 'Pre-loved finds that fund the causes you care about',
    cta: 'Browse the shop',
    href: '/product',
  },
  {
    imageSrc: '/images/home/home-banner-modal-2.jpg',
    eyebrow: 'Events',
    title: 'Back an appeal or vote on what a charity funds next',
    cta: 'See events',
    href: '/events',
  },
];

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
};

const num = (v: unknown) =>
  typeof v === 'number' && Number.isFinite(v) ? v : 0;

/**
 * Signed-in home banner: greeting, the one thing that needs the member most
 * (orders to ship, unread messages, first listing), live stats, role-aware
 * shortcuts and a promo slider.
 */
const HomeMemberBanner = () => {
  const { data: session } = useSession();
  const user = session?.user as
    | { id?: string; name?: string; role?: string; charityId?: string }
    | undefined;
  const isCharity = user?.role === 'CHARITY' || user?.role === 'CHARITY_STAFF';
  const isAdmin = isAdminRole(user?.role);
  const favourites = useSelector(
    (state: { favorites?: { count?: number } }) => state.favorites?.count || 0
  );
  const { data, loading } = useDashboardOverview(
    session?.token as string | undefined,
    'month'
  );
  const [hello, setHello] = useState('Welcome back');
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => setHello(greeting()), []);
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      return;
    const id = window.setInterval(
      () => setSlide(s => (s + 1) % SLIDES.length),
      6000
    );
    return () => window.clearInterval(id);
  }, [paused]);

  const firstName = (user?.name || '').split(' ')[0];
  const initial = (firstName || 'A').charAt(0).toUpperCase();
  const roleLabel = isAdmin ? 'Admin' : isCharity ? 'Charity' : 'Member';
  const accountPath = getAccountPathForRole(
    user?.role,
    user?.id,
    user?.charityId
  );
  const tab = (t: string) =>
    `${accountPath}${accountPath.includes('?') ? '&' : '?'}tab=${t}`;

  const seller = (data?.seller || {}) as Record<string, unknown>;
  const status = (seller.statusSummary || {}) as Record<string, number>;
  const toShip = num(status.pending) + num(status.confirmed);
  const unread = num(data?.messaging?.unreadCount);
  const live = num(data?.listings?.live);
  const toCharity = num(seller.charityProfit);

  const nudge: Nudge = useMemo(() => {
    if (toShip > 0)
      return {
        icon: Truck,
        text: `You have ${toShip} order${toShip === 1 ? '' : 's'} to ship`,
        href: tab('sold'),
        cta: 'View orders',
      };
    if (unread > 0)
      return {
        icon: Inbox,
        text: `You have ${unread} unread message${unread === 1 ? '' : 's'}`,
        href: '/messaging',
        cta: 'Open inbox',
      };
    if (!loading && live === 0 && !isAdmin)
      return {
        icon: PlusCircle,
        text: isCharity
          ? 'Add your first shop item'
          : 'List your first item in two minutes',
        href: '/product/post-product',
        cta: 'Start',
      };
    if (isAdmin)
      return {
        icon: ClipboardCheck,
        text: 'Check the listings waiting for review',
        href: '/admin?tab=review',
        cta: 'Review',
      };
    return {
      icon: Sparkles,
      text: 'New pre-loved finds just landed',
      href: '/product',
      cta: 'Browse',
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toShip, unread, live, loading, isCharity, isAdmin, accountPath]);

  const stats = [
    {
      label: isCharity ? 'Raised this month' : 'To charity this month',
      value: formatMoney(toCharity),
    },
    { label: 'Live listings', value: String(live) },
    { label: 'Unread messages', value: String(unread) },
  ];

  const actions: Action[] = isAdmin
    ? [
        {
          label: 'Review queue',
          href: '/admin?tab=review',
          icon: ClipboardCheck,
          primary: true,
        },
        { label: 'Browse all', href: '/product', icon: Search },
        { label: 'Admin dashboard', href: '/admin', icon: LayoutDashboard },
        { label: 'Promoted', href: '/admin?tab=promoted', icon: Megaphone },
      ]
    : isCharity
      ? [
          {
            label: 'Add an item',
            href: '/product/post-product',
            icon: PlusCircle,
            primary: true,
          },
          { label: 'Browse all', href: '/product', icon: Search },
          { label: 'Payouts', href: tab('payouts'), icon: HandCoins },
          { label: 'My listings', href: tab('listings'), icon: Package },
        ]
      : [
          {
            label: 'Sell an item',
            href: '/product/post-product',
            icon: PlusCircle,
            primary: true,
          },
          { label: 'Browse all', href: '/product', icon: Search },
          {
            label: favourites ? `Favourites · ${favourites}` : 'Favourites',
            href: '/favourite',
            icon: Heart,
          },
          { label: 'My listings', href: tab('listings'), icon: Package },
        ];

  const NudgeIcon = nudge.icon;
  const current = SLIDES[slide];

  return (
    <section className="ap-member-hero pt-6 pb-6 sm:pt-3 sm:pb-4">
      <div className="custom-container">
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-5 md:grid-cols-1">
          {/* member card */}
          <div className="ap-member-card relative isolate overflow-hidden rounded-[30px] p-7 text-white sm:rounded-[24px] sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[16px] font-semibold text-[#611192]">
                  {initial}
                </span>
                <div>
                  <p className="text-[12px] text-white/70">{hello}</p>
                  <p className="text-[14px] font-semibold text-white!">
                    {roleLabel}
                  </p>
                </div>
              </div>
              <Link
                href={accountPath}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/12 px-3.5 text-[12.5px] font-semibold text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-white/20"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden /> Dashboard
              </Link>
            </div>

            <h1 className="ap-display mt-6 text-[38px] leading-[1.1] text-white! laptop-m:text-[32px] sm:mt-5 sm:text-[28px]">
              Welcome back{firstName ? `, ${firstName}` : ''}
            </h1>

            <Link
              href={nudge.href}
              className="group mt-5 flex items-center gap-3 rounded-2xl bg-white p-3 text-[#0B0112] shadow-[0_16px_30px_-16px_rgba(0,0,0,0.5)] transition hover:-translate-y-px"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F2E8F8] text-[#611192]">
                <NudgeIcon className="h-5 w-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1 text-[14px] font-semibold">
                {nudge.text}
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#611192] px-3.5 py-2 text-[12.5px] font-semibold text-white">
                {nudge.cta}{' '}
                <ArrowRight
                  className="h-3.5 w-3.5 transition group-hover:translate-x-0.5"
                  aria-hidden
                />
              </span>
            </Link>

            {!isAdmin ? (
              <dl className="mt-4 grid grid-cols-3 gap-2">
                {stats.map(s => (
                  <div
                    key={s.label}
                    className="rounded-2xl bg-white/10 px-3.5 py-3 ring-1 ring-white/15 backdrop-blur"
                  >
                    <dt className="text-[11px] leading-tight text-white/70">
                      {s.label}
                    </dt>
                    <dd
                      className={`mt-1.5 font-primary text-[22px] leading-none text-white sm:text-[19px] ${loading ? 'animate-pulse text-white/40' : ''}`}
                    >
                      {loading ? '—' : s.value}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}

            <div className="mt-5 grid grid-cols-4 gap-2 sm:grid-cols-2">
              {actions.map(a => {
                const Icon = a.icon;
                return (
                  <Link
                    key={a.label}
                    href={a.href}
                    className={`group flex flex-col items-start gap-3 rounded-2xl p-3.5 text-[13px] font-semibold transition sm:flex-row sm:items-center sm:gap-2 sm:p-3 ${
                      a.primary
                        ? 'bg-white text-[#3B055C] hover:bg-[#F7EFFC]'
                        : 'bg-white/10 text-white ring-1 ring-white/15 hover:bg-white/18'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${a.primary ? 'bg-[#611192] text-white' : 'bg-white/15 text-white'}`}
                    >
                      <Icon className="h-[18px] w-[18px]" aria-hidden />
                    </span>
                    <span className="leading-tight">{a.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* promo slider */}
          <div
            className="relative isolate min-h-[400px] overflow-hidden rounded-[30px] bg-[#14021F] md:min-h-[320px] sm:min-h-[280px] sm:rounded-[24px]"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            aria-roledescription="carousel"
            aria-label="Highlights"
          >
            {SLIDES.map((s, i) => (
              <Image
                key={s.imageSrc}
                src={s.imageSrc}
                alt=""
                fill
                priority={i === 0}
                sizes="(max-width: 991px) 100vw, 55vw"
                className={`-z-10 object-cover transition duration-1000 ${i === slide ? 'scale-100 opacity-100' : 'scale-105 opacity-0'}`}
              />
            ))}
            <span className="absolute inset-0 -z-10 bg-gradient-to-t from-[#14021F]/90 via-[#14021F]/30 to-transparent" />
            <div
              className="absolute top-5 right-5 left-5 flex gap-1.5"
              aria-hidden
            >
              {SLIDES.map((s, i) => (
                <span
                  key={s.imageSrc}
                  className="h-1 flex-1 overflow-hidden rounded-full bg-white/25"
                >
                  <span
                    className={`block h-full rounded-full bg-white ${i === slide ? (paused ? 'w-full' : 'ap-slide-progress') : i < slide ? 'w-full' : 'w-0'}`}
                  />
                </span>
              ))}
            </div>
            <div
              className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-7 sm:p-5"
              aria-live="polite"
            >
              <div key={slide} className="ap-slide-in max-w-[460px]">
                <p className="ap-eyebrow text-white/80!">{current.eyebrow}</p>
                <h2 className="mt-3 font-primary text-[32px] leading-[1.15] text-white md:text-[26px] sm:text-[22px]">
                  {current.title}
                </h2>
                <Link
                  href={current.href}
                  className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[14px] font-semibold text-[#0B0112] transition hover:bg-[#F2E8F8] sm:h-10"
                >
                  {current.cta} <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSlide(s => (s - 1 + SLIDES.length) % SLIDES.length)
                  }
                  aria-label="Previous highlight"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/25"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => setSlide(s => (s + 1) % SLIDES.length)}
                  aria-label="Next highlight"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/25"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeMemberBanner;
