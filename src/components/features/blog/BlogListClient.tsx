'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Mail, Search, X } from 'lucide-react';
import {
  BlogCard,
  BlogFeatureCard,
  BlogMiniCard,
  tagLabel,
} from '@/components/common/cards/blog/blogCards';
import { mapBlogToCard, type BlogPostRecord } from '@/lib/server-api';
import { blogPosts as staticPosts } from '@/libs/blogs';
import { useGetBlogPostsQuery } from '@/store/api/angelpageApi';
import './blog.css';

type BlogListClientProps = {
  initialPosts?: BlogPostRecord[];
};

const TOPIC_ORDER = ['guides', 'stories', 'news'];
const TOPIC_LABEL: Record<string, string> = {
  guides: 'Guides',
  stories: 'Stories',
  news: 'News',
};

export default function BlogListClient({
  initialPosts = [],
}: BlogListClientProps) {
  const { data: posts } = useGetBlogPostsQuery({});
  const resolved = (posts ?? initialPosts) as BlogPostRecord[];
  const source = resolved.length > 0 ? resolved : staticPosts;

  const [topic, setTopic] = useState<string>('all');
  const [query, setQuery] = useState('');

  const sorted = useMemo(
    () =>
      [...source].sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return (
          new Date(b.publishedAt || 0).getTime() -
          new Date(a.publishedAt || 0).getTime()
        );
      }),
    [source]
  );

  const topics = useMemo(() => {
    const counts = new Map<string, number>();
    sorted.forEach(p => {
      const k = (p.category || 'stories').toLowerCase();
      counts.set(k, (counts.get(k) || 0) + 1);
    });
    return [...counts.entries()].sort((a, b) => {
      const ia = TOPIC_ORDER.indexOf(a[0]);
      const ib = TOPIC_ORDER.indexOf(b[0]);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
  }, [sorted]);

  const q = query.trim().toLowerCase();
  const filtered = sorted.filter(p => {
    if (topic !== 'all' && (p.category || 'stories').toLowerCase() !== topic)
      return false;
    if (!q) return true;
    return [p.title, p.excerpt, p.category, ...(p.tags || [])]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });
  const browsing = topic === 'all' && !q;
  const cards = filtered.map(mapBlogToCard);
  const [lead, ...others] = browsing ? cards : [undefined, ...cards];
  const side = browsing ? others.slice(0, 3) : [];
  const rest = browsing ? others.slice(3) : others;

  return (
    <div className="bg-white">
      {/* journal front page: lead story + title and the next three */}
      <section className="custom-container pt-8 pb-12 sm:pt-4 sm:pb-8">
        <div
          className={`grid gap-10 lg:gap-8 md:grid-cols-1 ${browsing && cards[0] ? 'grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]' : 'grid-cols-1'}`}
        >
          {browsing && cards[0] ? <BlogFeatureCard blog={cards[0]} /> : null}
          <div className="flex flex-col md:order-first">
            <p className="text-[12px] font-semibold tracking-[0.18em] text-[#611192] uppercase">
              The Angelpage Journal
            </p>
            <h1 className="ap-display mt-3 text-[52px] leading-[1.05] text-[#0B0112] lg:text-[44px] sm:text-[34px]">
              Stories, guides and{' '}
              <span className="ap-blog-accent">good news</span>
            </h1>
            <p className="mt-4 max-w-[480px] text-[15px] leading-relaxed text-[#5D5866]">
              How shopping pre-loved funds real causes: guides for sellers and
              charities, stories from the people we help, and news from
              Angelpage.
            </p>
            {side.length ? (
              <div className="mt-8 border-t border-[#EEE8F1] pt-2">
                <p className="pt-4 pb-1 text-[12px] font-semibold tracking-[0.14em] text-[#8A888C] uppercase">
                  Also in the journal
                </p>
                <ul className="divide-y divide-[#F0EBF3]">
                  {side.map((b, i) => (
                    <li key={b!.id} className="py-4">
                      <BlogMiniCard blog={b!} n={i + 1} />
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* topic bar */}
      <div className="sticky top-0 z-30 border-b border-[#F0EBF2] bg-white/95 backdrop-blur-md">
        <div className="custom-container flex items-center justify-between gap-4 py-3 sm:flex-col sm:items-stretch sm:gap-2.5">
          <div
            className="ap-no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1"
            role="tablist"
            aria-label="Topics"
          >
            {[['all', sorted.length] as [string, number], ...topics].map(
              ([key, count]) => {
                const active = topic === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTopic(key)}
                    className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-[13px] font-medium transition ${
                      active
                        ? 'bg-[#0B0112] text-white'
                        : 'bg-[#F4F1F6] text-[#474648] hover:bg-[#F2E8F8] hover:text-[#611192]'
                    }`}
                  >
                    {key === 'all'
                      ? 'All Stories'
                      : TOPIC_LABEL[key] || tagLabel(key)}
                    <span
                      className={`rounded-full px-1.5 text-[11px] ${active ? 'bg-white/20 text-white' : 'bg-white text-[#8A888C]'}`}
                    >
                      {count}
                    </span>
                  </button>
                );
              }
            )}
          </div>
          <label className="relative w-[280px] shrink-0 sm:w-full">
            <span className="sr-only">Search stories</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#8A888C]"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search stories"
              className="h-10 w-full rounded-full bg-white pr-10 pl-10 text-[14px] text-[#0B0112] ring-1 ring-[#ECE8EE] outline-none placeholder:text-[#8A888C] focus:ring-2 focus:ring-[#611192]/30"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#8A888C]"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            ) : null}
          </label>
        </div>
      </div>

      <div className="custom-container py-12 sm:py-6">
        {rest.filter(Boolean).length > 0 ? (
          <>
            <div className="mb-6 flex items-baseline justify-between sm:mb-4">
              <h2 className="ap-display text-[28px] sm:text-[22px]">
                {browsing
                  ? 'More stories'
                  : `${filtered.length} result${filtered.length === 1 ? '' : 's'}`}
              </h2>
            </div>
            <div className="grid grid-cols-3 gap-x-6 gap-y-12 md:grid-cols-2 sm:grid-cols-1 sm:gap-y-10">
              {rest.filter(Boolean).map(b => (
                <div key={b!.id}>
                  <BlogCard blog={b!} />
                </div>
              ))}
            </div>
          </>
        ) : !lead && !side.length ? (
          <div className="rounded-[24px] bg-[#FCF7FE] px-6 py-14 text-center">
            <p className="font-primary text-[24px] text-[#0B0112]">
              No stories match
            </p>
            <p className="mt-2 text-[14px] text-[#6B686E]">
              Try another word or topic.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setTopic('all');
              }}
              className="mt-5 inline-flex h-10 items-center rounded-full bg-[#611192] px-5 text-[14px] font-medium text-white"
            >
              Show all stories
            </button>
          </div>
        ) : null}

        {/* closing cards */}
        <div className="mt-16 grid grid-cols-2 gap-5 md:grid-cols-1 sm:mt-10">
          <section className="relative isolate overflow-hidden rounded-[24px] bg-[#14021F] p-7 text-white sm:p-5">
            <div className="pointer-events-none absolute -right-16 -bottom-24 -z-10 h-64 w-64 rounded-full bg-[#611192] opacity-60 blur-3xl" />
            <Mail className="h-6 w-6 text-[#D9B8F0]" aria-hidden />
            <h2 className="mt-4 font-primary text-[24px] text-white">
              New stories, straight to your inbox
            </h2>
            <p className="mt-2 text-[14px] text-white/65">
              Sign up at the bottom of any page for impact updates and tips.
            </p>
            <button
              type="button"
              onClick={() =>
                document
                  .querySelector('footer input[type="email"]')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
              }
              className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-semibold text-[#0B0112]"
            >
              Go to sign-up <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          </section>
          <section className="rounded-[24px] bg-[#FBF4FE] p-7 sm:p-5">
            <p className="ap-eyebrow">For charities</p>
            <h2 className="mt-3 font-primary text-[24px] text-[#0B0112]">
              Have a story to share?
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[#6B686E]">
              Charities with blogging access can write posts from the Community
              tab of their dashboard. Our team reviews every post before it goes
              live.
            </p>
            <Link
              href="/contact"
              className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-full bg-[#611192] px-4 text-[13px] font-semibold text-white transition hover:bg-[#4C0D73]"
            >
              Get in touch <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
