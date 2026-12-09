'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe2 } from 'lucide-react';
import {
  markPrefsSeen,
  readCountryCode,
  writeCountry,
  type MarketCountry,
} from '@/lib/marketPreference';

const OPTIONS: {
  code: MarketCountry;
  name: string;
  currency: string;
  short: string;
}[] = [
  { code: 'US', name: 'United States', currency: 'USD $', short: 'US · $' },
  { code: 'GB', name: 'United Kingdom', currency: 'GBP £', short: 'UK · £' },
  { code: 'CA', name: 'Canada', currency: 'CAD $', short: 'CA · $' },
];

/**
 * Pick the shopping region: each region shows its own products, priced in its
 * currency (US dollars, pounds, Canadian dollars). Other countries use the US
 * catalogue. Reloads so every list and price switches together.
 */
export default function MarketSwitch({
  variant = 'pill',
}: {
  variant?: 'pill' | 'list';
}) {
  const [market, setMarket] = useState<MarketCountry>('US');
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => setMarket(readCountryCode() || 'US'), []);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (
        e instanceof KeyboardEvent
          ? e.key === 'Escape'
          : !ref.current?.contains(e.target as Node)
      )
        setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  const choose = (code: MarketCountry) => {
    setOpen(false);
    if (code === market) return;
    writeCountry(code);
    markPrefsSeen();
    window.location.reload();
  };

  if (variant === 'list') {
    return (
      <div
        role="radiogroup"
        aria-label="Shopping region"
        className="grid grid-cols-3 gap-2"
      >
        {OPTIONS.map(o => (
          <button
            key={o.code}
            type="button"
            role="radio"
            aria-checked={market === o.code}
            onClick={() => choose(o.code)}
            className={`rounded-2xl px-3 py-2.5 text-left text-[13px] ring-1 transition ${
              market === o.code
                ? 'bg-[#611192] text-white ring-[#611192]'
                : 'bg-white text-[#0B0112] ring-[#E6DEEC]'
            }`}
          >
            <span className="block font-semibold">
              {o.code === 'GB' ? 'UK' : o.code}
            </span>
            <span
              className={`block text-[12px] ${market === o.code ? 'text-white/80' : 'text-[#6B6672]'}`}
            >
              {o.currency}
            </span>
          </button>
        ))}
      </div>
    );
  }

  const current = OPTIONS.find(o => o.code === market) || OPTIONS[0];
  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Shopping region: ${current.name}`}
        onClick={() => setOpen(v => !v)}
        className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#F2E8F8] px-3 text-[11.5px] font-semibold tracking-[0.04em] text-[#3B055C] transition hover:bg-[#EADBF3]"
      >
        <Globe2 className="h-3.5 w-3.5" aria-hidden />
        {current.short}
        <ChevronDown
          className={`h-3 w-3 transition ${open ? 'rotate-180' : ''}`}
          aria-hidden
        />
      </button>
      {open ? (
        <ul
          role="listbox"
          aria-label="Shopping region"
          className="absolute top-[calc(100%+8px)] right-0 z-[1100] w-[240px] overflow-hidden rounded-2xl border border-[#ECE8EE] bg-white p-1.5 shadow-[0_18px_50px_rgba(11,1,18,0.14)]"
        >
          {OPTIONS.map(o => (
            <li key={o.code}>
              <button
                type="button"
                role="option"
                aria-selected={o.code === market}
                onClick={() => choose(o.code)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[14px] transition hover:bg-[#F7F2FA] ${
                  o.code === market
                    ? 'font-semibold text-[#611192]'
                    : 'text-[#2A2330]'
                }`}
              >
                <span>
                  {o.name}
                  <span className="ml-1.5 text-[12px] font-normal text-[#8A888C]">
                    {o.currency}
                  </span>
                </span>
                {o.code === market ? (
                  <Check className="h-4 w-4" aria-hidden />
                ) : null}
              </button>
            </li>
          ))}
          <li className="px-3 pt-1.5 pb-1 text-[11.5px] leading-snug text-[#8A888C]">
            Each region shows its own items and prices. Other countries see the
            US shop.
          </li>
        </ul>
      ) : null}
    </div>
  );
}
