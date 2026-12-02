'use client';

import React, { useEffect, useState } from 'react';
import { ChevronDown, ListOrdered } from 'lucide-react';

type Heading = { id: string; text: string };

const slug = (t: string) =>
  t
    .toLowerCase()
    .replace(/^\d+(\.\d+)*\.?\s*/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 60);

/**
 * "On this page" for the legal pages: reads the section headings from the
 * article (h2 or h4), gives each an anchor, and highlights the one in view.
 * Desktop: sticky list. Phone/tablet: a collapsible box above the text.
 */
export default function LegalToc({ targetId }: { targetId: string }) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [active, setActive] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const root = document.getElementById(targetId);
    if (!root) return;
    const used = new Set<string>();
    const list: Heading[] = [];
    root.querySelectorAll<HTMLElement>('h2, h4').forEach(h => {
      const text = (h.textContent || '').trim();
      if (!text) return;
      let id = h.id || slug(text) || `section-${list.length + 1}`;
      while (used.has(id)) id = `${id}-2`;
      used.add(id);
      h.id = id;
      h.classList.add('ap-legal-anchor');
      list.push({ id, text: text.replace(/\s+/g, ' ') });
    });
    setHeadings(list);

    const io = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-90px 0px -65% 0px' }
    );
    list.forEach(h => {
      const el = document.getElementById(h.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [targetId]);

  if (headings.length < 2) return null;

  const links = (
    <ol className="space-y-0.5">
      {headings.map((h, i) => (
        <li key={h.id}>
          <a
            href={`#${h.id}`}
            onClick={() => setOpen(false)}
            className={`flex gap-2.5 rounded-xl px-3 py-2 text-[13.5px] leading-snug transition ${
              active === h.id
                ? 'bg-[#F2E8F8] font-semibold text-[#611192]'
                : 'text-[#5D5866] hover:bg-[#F8F5FA] hover:text-[#0B0112]'
            }`}
          >
            <span className="w-5 shrink-0 text-right tabular-nums text-[#B9A9C6]">
              {i + 1}
            </span>
            <span className="line-clamp-2">
              {h.text.replace(/^\d+(\.\d+)*\.?\s*/, '')}
            </span>
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <nav
        aria-label="On this page"
        className="sticky top-24 max-h-[calc(100vh-120px)] overflow-y-auto pr-1 md:hidden"
      >
        <p className="mb-3 px-3 text-[12px] font-semibold tracking-[0.14em] text-[#8A888C] uppercase">
          On this page
        </p>
        {links}
      </nav>
      <div className="hidden overflow-hidden rounded-2xl bg-[#FAF8FB] ring-1 ring-[#EEE8F1] md:block">
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          aria-expanded={open}
          className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-[14px] font-medium text-[#0B0112]"
        >
          <span className="inline-flex items-center gap-2">
            <ListOrdered className="h-4 w-4 text-[#611192]" aria-hidden /> On
            this page · {headings.length} sections
          </span>
          <ChevronDown
            className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`}
            aria-hidden
          />
        </button>
        {open ? (
          <div className="max-h-[60vh] overflow-y-auto border-t border-[#ECE8EE] p-2">
            {links}
          </div>
        ) : null}
      </div>
    </>
  );
}
