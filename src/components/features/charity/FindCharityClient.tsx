'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from '@/components/common/SafeImage';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  HandHeart,
  Search,
  ShoppingBag,
  Store,
  X,
} from 'lucide-react';
import FavoriteButton from '@/components/elements/button/FavoriteButton';
import Pagination from '@/components/elements/Pagination';
import type { CharitiesListResponse, CharityRecord } from '@/lib/server-api';
import { useGetCharitiesQuery } from '@/store/api/angelpageApi';
import { CHARITY_SHARE_PERCENT } from '@/constants/brand';
import './find-charity.css';

const QUICK = ['Food', 'Animal', 'Children', 'Hospice', 'School', 'Homeless'];
// Charities without a banner get a tinted monogram instead of a stock photo,
// so a card never suggests a photo belongs to a charity it doesn't.
const TINTS = [
  ['#611192', '#A24FD1'],
  ['#3B055C', '#7B2CB0'],
  ['#00775F', '#2BAE8E'],
  ['#B4475F', '#E07A8F'],
  ['#1F4FA8', '#5C8BE0'],
  ['#9A5B00', '#D99A2B'],
];
const tintFor = (name = '') =>
  TINTS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];
const PAGE_SIZE = 12;

type Charity = CharityRecord & {
  charityBannerImage?: string;
  websiteLink?: string;
};
type ListResponse = CharitiesListResponse & { totalCharities?: number };

const STEPS = [
  {
    icon: Search,
    title: 'Pick a charity',
    text: 'Search by name and open its storefront.',
  },
  {
    icon: ShoppingBag,
    title: 'Shop or list for it',
    text: 'Buy from its shop, or list your own items for it.',
  },
  {
    icon: HandHeart,
    title: 'Most of the sale reaches it',
    text: `Up to ${CHARITY_SHARE_PERCENT}% of every sale, shown on each listing.`,
  },
];

function Monogram({
  name,
  className = '',
}: {
  name: string;
  className?: string;
}) {
  const [a, b] = tintFor(name);
  return (
    <span
      className={`ap-monogram ${className}`}
      style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}
      aria-hidden
    >
      <span>{(name || 'C').charAt(0).toUpperCase()}</span>
    </span>
  );
}

function CharityCard({ charity }: { charity: Charity; index: number }) {
  const href = charity.storefrontId
    ? `/charity/store/${charity.storefrontId}`
    : `/charity/find-a-charity/${charity._id}`;
  const name = charity.charityName || 'Charity';
  return (
    <article className="ap-charity-card group relative flex h-full flex-col overflow-hidden rounded-[26px] bg-white ring-1 ring-[#ECE7F0] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-24px_rgba(59,5,92,0.35)] hover:ring-[#DCCBE8]">
      <div className="relative aspect-[16/9] overflow-hidden">
        {charity.charityBannerImage ? (
          <Image
            src={charity.charityBannerImage}
            alt=""
            fill
            sizes="(max-width: 767px) 92vw, (max-width: 1170px) 45vw, 380px"
            className="object-cover transition duration-700 group-hover:scale-[1.05]"
          />
        ) : (
          <Monogram name={name} className="absolute inset-0 text-[120px]" />
        )}
        <span
          className="absolute inset-0 bg-gradient-to-t from-[#0B0112]/45 via-transparent to-transparent"
          aria-hidden
        />
        <span className="absolute top-3 right-3 z-10 rounded-full bg-white/95 shadow">
          <FavoriteButton itemId={charity._id} type="Charity" />
        </span>
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#00775F] backdrop-blur">
          <BadgeCheck className="h-3.5 w-3.5" aria-hidden /> Verified
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start gap-3">
          <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl ring-1 ring-[#EFE7F4]">
            {charity.profileImage ? (
              <Image
                src={charity.profileImage}
                alt=""
                width={48}
                height={48}
                className="h-full w-full object-cover"
              />
            ) : (
              <Monogram name={name} className="h-full w-full text-[22px]" />
            )}
          </span>
          <div className="min-w-0">
            <h2 className="line-clamp-2 font-primary text-[19px] leading-snug text-[#0B0112] capitalize">
              <Link
                href={href}
                className="after:absolute after:inset-0 group-hover:text-[#611192]"
              >
                {name.toLowerCase()}
              </Link>
            </h2>
            {charity.charityNumber ? (
              <p className="mt-0.5 text-[12px] text-[#8A888C]">
                Reg. no. {charity.charityNumber}
              </p>
            ) : null}
          </div>
        </div>
        <p className="mt-3 line-clamp-2 text-[14px] leading-relaxed text-[#5D5866]">
          {charity.description ||
            'Shop pre-loved items that fund this charity’s work.'}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F4ECF9] px-4 text-[13px] font-semibold text-[#611192] transition group-hover:bg-[#611192] group-hover:text-white">
            <Store className="h-4 w-4" aria-hidden />{' '}
            {charity.storefrontId ? 'Shop storefront' : 'View charity'}
          </span>
          <span className="text-[12px] font-medium text-[#8A888C]">
            Up to {CHARITY_SHARE_PERCENT}% to them
          </span>
        </div>
      </div>
    </article>
  );
}

function CardSkeleton() {
  return (
    <div
      className="overflow-hidden rounded-[24px] bg-white ring-1 ring-[#ECE8EE]"
      aria-hidden
    >
      <div className="aspect-[16/9] animate-pulse bg-[#F2E8F8]" />
      <div className="space-y-3 px-5 pb-5">
        <div className="mt-5 h-12 w-12 rounded-2xl bg-[#EFEAF2]" />
        <div className="h-5 w-2/3 animate-pulse rounded bg-[#EFEAF2]" />
        <div className="h-3 w-1/3 animate-pulse rounded bg-[#EFEAF2]" />
        <div className="h-3 w-full animate-pulse rounded bg-[#EFEAF2]" />
      </div>
    </div>
  );
}

type FindCharityClientProps = {
  initialData?: CharitiesListResponse | null;
};

export default function FindCharityClient({
  initialData,
}: FindCharityClientProps) {
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // live search: debounce typing; 2+ characters, or empty to show all
  useEffect(() => {
    const term = input.trim();
    const id = window.setTimeout(() => {
      if (term.length === 0 || term.length >= 2) {
        setSearch(term);
        setPage(1);
      }
    }, 300);
    return () => window.clearTimeout(id);
  }, [input]);

  const { data, isFetching } = useGetCharitiesQuery({
    page,
    limit: PAGE_SIZE,
    search,
  });
  const fallback =
    !search && page === 1 ? (initialData as ListResponse | null) : null;
  const result = (data as ListResponse | undefined) ?? fallback ?? undefined;
  const charities = useMemo(
    () => (result?.charities ?? []) as Charity[],
    [result]
  );
  const totalPages = result?.totalPages ?? 0;
  const total = result?.totalCharities;
  const loading = !result && isFetching;
  const featured = ((initialData?.charities ?? []) as Charity[]).length
    ? ((initialData?.charities ?? []) as Charity[])
    : charities;
  const spotlight = featured.slice(0, 3);

  const changePage = (next: number) => {
    if (next < 1 || next > totalPages) return;
    setPage(next);
    document
      .getElementById('charity-results')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bg-[#FBF9FC]">
      {/* hero */}
      <section className="ap-fac-hero relative overflow-hidden">
        <div className="custom-container relative z-[1] grid grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] items-center gap-12 pt-14 pb-16 md:grid-cols-1 md:pt-8 md:pb-10 sm:gap-8 sm:pt-6">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[12px] font-semibold text-[#611192] ring-1 ring-[#E9DDF1]">
              <HandHeart className="h-3.5 w-3.5" aria-hidden /> Charities on
              Angelpage
            </p>
            <h1 className="ap-display mt-5 text-[56px] leading-[1.05] text-[#0B0112] lg:text-[48px] sm:mt-4 sm:text-[34px]">
              Find a cause.
              <br />
              <span className="ap-hero-accent">Shop its store.</span>
            </h1>
            <p className="mt-4 max-w-[500px] text-[16px] leading-relaxed text-[#4A4452] sm:text-[15px]">
              Every charity has its own storefront. Buy what it sells or list
              your pre-loved items for it, and up to {CHARITY_SHARE_PERCENT}% of
              each sale goes to its work.
            </p>
            <label className="relative mt-7 block max-w-[560px]">
              <span className="sr-only">Search charities by name</span>
              <Search
                className="pointer-events-none absolute top-1/2 left-5 h-5 w-5 -translate-y-1/2 text-[#8A888C]"
                aria-hidden
              />
              <input
                type="search"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Search charities by name"
                className="h-[60px] w-full rounded-full bg-white pr-14 text-[16px] text-[#0B0112] shadow-[0_18px_40px_-18px_rgba(59,5,92,0.45)] ring-1 ring-[#E6DEEC] outline-none placeholder:text-[#8A888C] focus:ring-2 focus:ring-[#611192] sm:h-14"
                style={{ paddingLeft: 52 }}
              />
              {input ? (
                <button
                  type="button"
                  onClick={() => setInput('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-4 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[#8A888C] hover:bg-[#F4F1F6]"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              ) : null}
            </label>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[13px] text-[#6B6573]">Try:</span>
              {QUICK.map(q => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setInput(q)}
                  className={`h-8 rounded-full px-3.5 text-[13px] font-medium ring-1 transition ${
                    input.toLowerCase() === q.toLowerCase()
                      ? 'bg-[#611192] text-white ring-[#611192]'
                      : 'bg-white text-[#2A2730] ring-[#E6DEEC] hover:ring-[#611192]'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
            <p className="mt-5 text-[13px] text-[#6B6573]" aria-live="polite">
              {search
                ? isFetching
                  ? 'Searching…'
                  : `${total ?? charities.length} result${(total ?? charities.length) === 1 ? '' : 's'} for “${search}”`
                : typeof total === 'number'
                  ? `${total.toLocaleString()} verified charities`
                  : 'Verified charities in the USA, Canada and the UK'}
            </p>
          </div>

          {/* featured stack: the first charities from the list */}
          <div
            className="relative mx-auto h-[400px] w-full max-w-[440px] md:hidden"
            aria-hidden
          >
            {spotlight.map((c, i) => (
              <div
                key={c._id}
                className={`ap-fac-stack ap-fac-stack--${i} absolute overflow-hidden rounded-[26px] bg-white ring-1 ring-[#ECE7F0]`}
              >
                <div className="relative h-[150px]">
                  {c.charityBannerImage ? (
                    <Image
                      src={c.charityBannerImage}
                      alt=""
                      fill
                      sizes="440px"
                      className="object-cover"
                    />
                  ) : (
                    <Monogram
                      name={c.charityName}
                      className="absolute inset-0 text-[90px]"
                    />
                  )}
                </div>
                <div className="p-4">
                  <p className="truncate font-primary text-[18px] capitalize text-[#0B0112]">
                    {(c.charityName || '').toLowerCase()}
                  </p>
                  <p className="mt-1 line-clamp-1 text-[13px] text-[#6B6573]">
                    {c.description || 'Verified charity on Angelpage'}
                  </p>
                </div>
              </div>
            ))}
            <div className="absolute right-0 bottom-2 z-[5] flex items-center gap-3 rounded-[20px] bg-white p-3 pr-5 shadow-[0_20px_40px_-18px_rgba(59,5,92,0.5)] ring-1 ring-[#EFE7F4]">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#611192] text-white">
                <HandHeart className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-primary text-[22px] leading-none text-[#0B0112]">
                  Up to {CHARITY_SHARE_PERCENT}%
                </span>
                <span className="text-[12px] text-[#6B6573]">
                  of each sale to the charity
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* how supporting works */}
        <div className="custom-container relative z-[1] pb-10 sm:pb-6">
          <ol className="grid grid-cols-3 overflow-hidden rounded-[22px] bg-white/80 ring-1 ring-[#ECE7F0] backdrop-blur sm:grid-cols-1">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li
                key={title}
                className="flex items-start gap-3 p-5 [&:not(:last-child)]:border-r [&:not(:last-child)]:border-[#F0EBF3] sm:[&:not(:last-child)]:border-r-0 sm:[&:not(:last-child)]:border-b"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F2E8F8] text-[#611192]">
                  <Icon className="h-[18px] w-[18px]" aria-hidden />
                </span>
                <span>
                  <span className="block text-[14px] font-semibold text-[#0B0112]">
                    {i + 1}. {title}
                  </span>
                  <span className="block text-[13px] leading-5 text-[#6B686E]">
                    {text}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* results */}
      <section
        id="charity-results"
        className="custom-container scroll-mt-4 pt-10 pb-6 sm:pt-6"
      >
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 className="ap-display text-[28px] sm:text-[23px]">
            {search ? 'Search results' : 'All charities'}
          </h2>
          {totalPages > 1 ? (
            <span className="text-[13px] text-[#8A888C]">
              Page {page} of {totalPages}
            </span>
          ) : null}
        </div>

        {loading ? (
          <div className="grid grid-cols-3 gap-5 md:grid-cols-2 sm:grid-cols-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : charities.length ? (
          <div
            className={`grid grid-cols-3 gap-5 transition-opacity md:grid-cols-2 sm:grid-cols-1 sm:gap-4 ${isFetching ? 'opacity-60' : ''}`}
          >
            {charities.map((c, i) => (
              <CharityCard key={c._id} charity={c} index={i} />
            ))}
          </div>
        ) : (
          <div className="mx-auto max-w-[440px] rounded-[24px] bg-white px-6 py-12 text-center ring-1 ring-[#ECE8EE]">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F2E8F8] text-[#611192]">
              <Search className="h-5 w-5" aria-hidden />
            </span>
            <p className="mt-5 font-primary text-[22px] text-[#0B0112]">
              No charity matches “{search}”
            </p>
            <p className="mt-2 text-[14px] text-[#6B686E]">
              Check the spelling, or try part of the name.
            </p>
            <button
              type="button"
              onClick={() => setInput('')}
              className="mt-6 inline-flex h-11 items-center rounded-full bg-[#611192] px-6 text-[14px] font-medium text-white"
            >
              Show all charities
            </button>
          </div>
        )}

        {totalPages > 1 ? (
          <div className="mt-10 flex justify-center">
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={changePage}
            />
          </div>
        ) : null}
      </section>

      {/* for charities */}
      <section className="custom-container pt-6 pb-16 sm:pb-8">
        <div className="relative isolate flex items-center justify-between gap-6 overflow-hidden rounded-[28px] bg-[#F6EEFA] p-8 ring-1 ring-[#EBDDF5] md:flex-col md:items-start sm:rounded-[22px] sm:p-5">
          <div className="max-w-[560px]">
            <p className="ap-eyebrow">For charities</p>
            <h2 className="mt-3 font-primary text-[28px] leading-tight text-[#0B0112] sm:text-[23px]">
              Are you a charity? Open your free storefront
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[#6B686E]">
              Sell donated and new stock, receive a share of supporters’ sales,
              run appeals and votes, and get paid out to your connected account.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/auth/register?type=charity"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#611192] px-6 text-[14px] font-semibold text-white transition hover:bg-[#4C0D73]"
            >
              Register your charity{' '}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href="/how-it-works"
              className="inline-flex h-12 items-center rounded-full bg-white px-6 text-[14px] font-medium text-[#611192] ring-1 ring-[#E2DCE6] transition hover:ring-[#611192]"
            >
              How it works
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
