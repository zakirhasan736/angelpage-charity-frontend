'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import type { FaqGroup } from '@/lib/faqGroups';

/** FAQ page body: search, topic tabs and grouped questions that open in place. */
export default function FaqBrowser({ groups }: { groups: FaqGroup[] }) {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('all');
  const q = query.trim().toLowerCase();

  const shown = useMemo(
    () =>
      groups
        .filter(g => topic === 'all' || g.id === topic)
        .map(g => ({
          ...g,
          items: q
            ? g.items.filter(i =>
                `${i.question} ${i.answer}`.toLowerCase().includes(q)
              )
            : g.items,
        }))
        .filter(g => g.items.length),
    [groups, topic, q]
  );
  const total = shown.reduce((n, g) => n + g.items.length, 0);

  return (
    <div>
      <div className="flex flex-col gap-4">
        <label className="relative block max-w-[620px]">
          <span className="sr-only">Search questions</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-5 h-5 w-5 -translate-y-1/2 text-[#8A888C]"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search: delivery, payouts, charity split…"
            className="h-[58px] w-full rounded-full bg-white pr-12 text-[16px] text-[#0B0112] shadow-[0_18px_40px_-18px_rgba(59,5,92,0.4)] ring-1 ring-[#E6DEEC] outline-none placeholder:text-[#8A888C] focus:ring-2 focus:ring-[#611192]"
            style={{ paddingLeft: 52 }}
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[#8A888C] hover:bg-[#F4F1F6]"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          ) : null}
        </label>
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Topics"
        >
          {[{ id: 'all', title: 'All topics' }, ...groups].map(g => (
            <button
              key={g.id}
              type="button"
              role="tab"
              aria-selected={topic === g.id}
              onClick={() => setTopic(g.id)}
              className={`h-10 rounded-full px-4 text-[14px] font-medium transition ${
                topic === g.id
                  ? 'bg-[#0B0112] text-white'
                  : 'bg-white text-[#2A2730] ring-1 ring-[#E6DEEC] hover:ring-[#611192]'
              }`}
            >
              {g.title}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-[13px] text-[#8A888C]" aria-live="polite">
        {q
          ? `${total} answer${total === 1 ? '' : 's'} for “${query.trim()}”`
          : `${total} questions`}
      </p>

      {shown.length ? (
        <div className="mt-4 space-y-12">
          {shown.map(g => (
            <section
              key={g.id}
              aria-labelledby={`faq-${g.id}`}
              className="grid grid-cols-[260px_minmax(0,1fr)] gap-10 lg:grid-cols-[220px_minmax(0,1fr)] md:grid-cols-1 md:gap-4"
            >
              <div>
                <h2
                  id={`faq-${g.id}`}
                  className="font-primary text-[26px] leading-tight text-[#0B0112] sm:text-[22px]"
                >
                  {g.title}
                </h2>
                <p className="mt-2 text-[14px] text-[#6B6573]">
                  {g.description}
                </p>
              </div>
              <div className="space-y-3">
                {g.items.map((item, i) => (
                  <details
                    key={item.question}
                    className="ap-faq-item group rounded-[20px] bg-white ring-1 ring-[#ECE6F0] transition"
                    open={Boolean(q) && i === 0}
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 sm:px-4">
                      <span className="text-[16px] font-semibold text-[#0B0112] sm:text-[15px]">
                        {item.question}
                      </span>
                      <span className="ap-faq-icon flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4ECF9] text-[#611192] transition">
                        <Plus className="h-4 w-4" aria-hidden />
                      </span>
                    </summary>
                    <p className="px-5 pb-5 text-[15px] leading-relaxed text-[#4A4452] sm:px-4">
                      {item.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-[24px] bg-[#FAF8FB] px-6 py-14 text-center ring-1 ring-[#EEE8F1]">
          <p className="font-primary text-[22px] text-[#0B0112]">
            No answers match that yet
          </p>
          <p className="mt-2 text-[14px] text-[#6B6573]">
            Try another word, or ask us directly. We reply within two working
            days.
          </p>
        </div>
      )}
    </div>
  );
}
