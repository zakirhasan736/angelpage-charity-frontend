'use client';

import { formatPrice } from '@/lib/price';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSelector } from 'react-redux';
import { useSession } from 'next-auth/react';
import { getAccountPathForRole } from '@/utils/navigationPaths';
import {
  ArrowUp,
  ArrowUpRight,
  BellRing,
  Lock,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import Image from '@/components/common/SafeImage';
import OriginBadge from '@/components/common/origin/OriginBadge';
import {
  useAskShopAssistantMutation,
  useCreatePriceAlertMutation,
} from '@/store/api/angelpageApi';
import { productDeal, productOrigin } from '@/lib/productOrigin';
import { affiliatePartner, affiliateLinkProps } from '@/lib/affiliate';
import { readCountryCode } from '@/lib/marketPreference';
import { ToastService } from '@/components/elements/notifications/ToastService';
import { ASSISTANT_EVENT, type AssistantOpenDetail } from './openShopAssistant';
import './shop-assistant.css';

type P = Record<string, any>;
type CompareRow = {
  id: string;
  slug?: string;
  name: string;
  image?: string | null;
  price: number;
  currency?: string;
  wasPrice?: number | null;
  percentOff?: number;
  condition?: string;
  soldBy?: string;
  checkout?: string;
  isAnchor?: boolean;
};
type Action =
  | { type: 'price_alert'; productId: string }
  | { type: 'go'; label: string; href: string };
type Msg = {
  role: 'user' | 'assistant';
  content: string;
  products?: P[];
  comparison?: {
    rows: CompareRow[];
    picks?: { lowestPrice?: string | null; savings?: number };
  } | null;
  followUps?: string[];
  actions?: Action[];
  error?: boolean;
};

const STORE_KEY = 'ap-assistant-v1';
const money = (n: number, currency?: string | null) => formatPrice(n, currency);

const HIDDEN =
  /^\/(admin|auth|reels|messaging|charity\/account|user\/account|charity\/complete-registrations)/;

function pageOf(path: string) {
  if (path === '/') return 'home';
  if (path.startsWith('/checkout')) return 'checkout';
  if (path.startsWith('/cart')) return 'cart';
  if (path.startsWith('/deals')) return 'deals';
  if (/^\/product\/(?!post-product|bulk-list)[^/]+$/.test(path))
    return 'product';
  if (path.startsWith('/product') || path.startsWith('/shop')) return 'listing';
  return 'other';
}

const STARTERS: Record<string, string[]> = {
  checkout: [
    'How is my payment protected?',
    'Why can’t Amazon items go in my basket?',
    'When will my order arrive?',
    'Can I return an item?',
  ],
  product: [
    'Find a cheaper alternative',
    'Compare this with similar items',
    'Is this a good deal?',
    'Alert me if the price drops',
  ],
  default: [
    'Show me today’s best deals',
    'Gift ideas under $50',
    'Find me a leather bag',
    'How does checkout work?',
  ],
};

function ProductMini({ p }: { p: P }) {
  const o = productOrigin(p);
  const d = productDeal(p);
  const partner = affiliatePartner(p);
  const link = partner
    ? affiliateLinkProps(partner, String(p._id))
    : { href: `/product/${p.slug || p._id}` };
  return (
    <li className="ap-asst-card">
      <Link
        {...link}
        className="relative block aspect-square overflow-hidden rounded-xl bg-[#F3EEF6]"
      >
        {p.images?.[0]?.url ? (
          <Image
            src={p.images[0].url}
            alt=""
            fill
            sizes="140px"
            className="object-cover"
          />
        ) : null}
        {d ? (
          <span className="absolute top-1.5 left-1.5 rounded-full bg-[#C8102E] px-1.5 py-0.5 text-[10px] font-bold text-white">
            −{d.percentOff}%
          </span>
        ) : null}
      </Link>
      <div className="mt-2 min-w-0">
        <OriginBadge origin={o} />
        <Link
          {...link}
          className="mt-1 line-clamp-2 text-[12.5px] leading-snug font-medium text-[#0B0112] hover:text-[#611192]"
        >
          {p.name}
        </Link>
        <p className="mt-1 flex items-baseline gap-1.5">
          <span
            className={`text-[14px] font-bold ${d ? 'text-[#C8102E]' : 'text-[#0B0112]'}`}
          >
            {money(Number(p.price), p.currency)}
          </span>
          {d ? (
            <s className="text-[11px] text-[#8A888C]">
              {money(d.wasPrice, p.currency)}
            </s>
          ) : null}
        </p>
        <Link
          {...link}
          className="mt-1.5 inline-flex h-7 items-center gap-1 rounded-full bg-[#611192] px-2.5 text-[11.5px] font-semibold text-white"
        >
          {partner ? `Buy on ${partner.name}` : 'View'}
          {partner ? <ArrowUpRight className="h-3 w-3" aria-hidden /> : null}
        </Link>
      </div>
    </li>
  );
}

function CompareTable({ c }: { c: NonNullable<Msg['comparison']> }) {
  return (
    <div className="ap-asst-compare mt-2 overflow-hidden rounded-xl ring-1 ring-[#ECE8EE]">
      <table className="w-full text-left text-[12px]">
        <thead className="bg-[#FAF7FC] text-[10.5px] font-semibold tracking-[0.08em] text-[#8A888C] uppercase">
          <tr>
            <th className="px-2.5 py-2">Item</th>
            <th className="px-2 py-2">Price</th>
            <th className="px-2 py-2">Sold by</th>
          </tr>
        </thead>
        <tbody>
          {c.rows.map(r => (
            <tr key={r.id} className={r.isAnchor ? 'bg-[#FBF7FD]' : ''}>
              <td className="border-t border-[#F0ECF2] px-2.5 py-2">
                <Link
                  href={`/product/${r.slug || r.id}`}
                  className="line-clamp-2 font-medium text-[#0B0112] hover:text-[#611192]"
                >
                  {r.isAnchor ? (
                    <span className="text-[#611192]">This · </span>
                  ) : null}
                  {r.name}
                </Link>
                {r.condition ? (
                  <span className="text-[11px] text-[#8A888C]">
                    {r.condition}
                  </span>
                ) : null}
              </td>
              <td className="border-t border-[#F0ECF2] px-2 py-2 whitespace-nowrap">
                <span className="font-semibold">
                  {money(r.price, r.currency)}
                </span>
                {c.picks?.lowestPrice === r.id ? (
                  <span className="ml-1 rounded-full bg-[#E8F6EF] px-1.5 text-[10px] font-semibold text-[#0F5132]">
                    Lowest
                  </span>
                ) : null}
                {r.percentOff ? (
                  <span className="block text-[10.5px] text-[#C8102E]">
                    −{r.percentOff}%
                  </span>
                ) : null}
              </td>
              <td className="border-t border-[#F0ECF2] px-2 py-2 text-[11.5px] text-[#4A4452]">
                {r.soldBy}
                <span className="block text-[10.5px] text-[#8A888C]">
                  {r.checkout}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Angelpage shopping assistant: floating button + chat panel on every shop
 * page. Finds products and deals across Angelpage sellers, charity shops and
 * partner stores, compares alternatives, sets price alerts and explains
 * basket, checkout and payment (it never takes card details).
 */
export default function ShopAssistant() {
  const pathname = usePathname() || '/';
  const page = pageOf(pathname);
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [productOverride, setProductOverride] = useState<string | null>(null);
  const [ask, { isLoading }] = useAskShopAssistantMutation();
  const [createAlert] = useCreatePriceAlertMutation();
  const cartItems = useSelector((s: any) => s.cart?.items || []);
  const { data: session } = useSession() || {};
  const resolveHref = (href: string) => {
    if (href !== 'account:orders') return href;
    const u: any = session?.user;
    return u?.id
      ? `${getAccountPathForRole(u.role, u.id, u.charityId)}?tab=bought`
      : '/auth/login';
  };
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const productId = useMemo(() => {
    if (productOverride) return productOverride;
    if (page !== 'product') return undefined;
    return decodeURIComponent(pathname.split('/')[2] || '') || undefined;
  }, [page, pathname, productOverride]);

  // keep the conversation for this tab
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORE_KEY);
      if (saved) setMsgs(JSON.parse(saved).slice(-20));
    } catch {
      /* storage unavailable */
    }
  }, []);
  useEffect(() => {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify(msgs.slice(-20)));
    } catch {
      /* storage unavailable */
    }
  }, [msgs]);
  useEffect(() => {
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [msgs, isLoading, open]);
  useEffect(() => setProductOverride(null), [pathname]);

  const send = useCallback(
    async (text: string, forProduct?: string) => {
      const content = text.trim();
      if (!content || isLoading) return;
      const next: Msg[] = [...msgs, { role: 'user', content }];
      setMsgs(next);
      setInput('');
      try {
        const cart = cartItems.slice(0, 10).map((i: any) => ({
          name: i.productId?.name || i.name || 'Item',
          price: Number(i.productId?.price ?? i.price ?? 0),
        }));
        const res: any = await ask({
          messages: next.map(m => ({ role: m.role, content: m.content })),
          context: {
            page,
            productId: forProduct || productId,
            cart,
            market: readCountryCode() || 'US',
          },
        }).unwrap();
        setMsgs(m => [
          ...m,
          {
            role: 'assistant',
            content: res.reply || 'Here’s what I found.',
            products: res.products || [],
            comparison: res.comparison || null,
            followUps: res.followUps || [],
            actions: res.actions || [],
          },
        ]);
      } catch (err: any) {
        setMsgs(m => [
          ...m,
          {
            role: 'assistant',
            error: true,
            content:
              err?.status === 429
                ? 'You’re sending messages quickly. Give it a moment and try again.'
                : 'Sorry, I couldn’t reach the assistant. Please try again.',
          },
        ]);
      }
    },
    [ask, cartItems, isLoading, msgs, page, productId]
  );

  // open from anywhere: "Ask the assistant" buttons
  useEffect(() => {
    const onOpen = (e: Event) => {
      const d = (e as CustomEvent<AssistantOpenDetail>).detail || {};
      setOpen(true);
      if (d.productId) setProductOverride(d.productId);
      if (d.prompt) setTimeout(() => send(d.prompt!, d.productId), 50);
      else setTimeout(() => inputRef.current?.focus(), 100);
    };
    window.addEventListener(ASSISTANT_EVENT, onOpen);
    return () => window.removeEventListener(ASSISTANT_EVENT, onOpen);
  }, [send]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  if (HIDDEN.test(pathname)) return null;

  const starters = STARTERS[page] || STARTERS.default;
  const runAction = async (a: Action) => {
    if (a.type === 'price_alert') {
      try {
        await createAlert({ productId: a.productId }).unwrap();
        ToastService.success('Price alert set. We’ll tell you when it drops.');
      } catch (err: any) {
        if (err?.status === 401)
          ToastService.error('Sign in to set price alerts');
        else ToastService.error('Could not set the alert');
      }
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-controls="ap-assistant"
        className={`ap-asst-launch ${page === 'product' ? 'is-pdp' : ''} ${open ? 'is-open' : ''}`}
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden />
        ) : (
          <Sparkles className="h-5 w-5" aria-hidden />
        )}
        <span className="ap-asst-launch__label">
          {open ? 'Close' : page === 'checkout' ? 'Checkout help' : 'Ask AI'}
        </span>
      </button>

      {open ? (
        <div
          id="ap-assistant"
          role="dialog"
          aria-label="Shopping assistant"
          className="ap-asst-panel"
        >
          <header className="flex items-center gap-3 border-b border-[#F0ECF2] px-4 py-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[linear-gradient(135deg,#611192,#B13BDB)] text-white">
              <Sparkles className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[14.5px] font-semibold text-[#0B0112]">
                Shopping assistant
              </p>
              <p className="truncate text-[11.5px] text-[#6B6672]">
                Products, deals, comparisons and checkout help
              </p>
            </div>
            {msgs.length ? (
              <button
                type="button"
                onClick={() => setMsgs([])}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#6B6672] hover:bg-[#F5F2F7]"
                aria-label="Start over"
                title="Start over"
              >
                <RotateCcw className="h-4 w-4" aria-hidden />
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#6B6672] hover:bg-[#F5F2F7]"
              aria-label="Close assistant"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </header>

          <div ref={listRef} className="ap-asst-list" aria-live="polite">
            {!msgs.length ? (
              <div className="px-1 pt-2">
                <p className="text-[15px] font-semibold text-[#0B0112]">
                  {page === 'checkout'
                    ? 'Need a hand with checkout?'
                    : 'Hi! What are you shopping for?'}
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-[#5D5866]">
                  I search Angelpage sellers, charity shops, Amazon, eBay and
                  other stores, find deals, compare alternatives and explain
                  checkout and delivery.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {starters.map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => send(s)}
                      className="ap-asst-chip"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {msgs.map((m, i) => (
              <div
                key={i}
                className={
                  m.role === 'user' ? 'ap-asst-row is-user' : 'ap-asst-row'
                }
              >
                <div
                  className={
                    m.role === 'user'
                      ? 'ap-asst-bubble is-user'
                      : `ap-asst-bubble ${m.error ? 'is-error' : ''}`
                  }
                >
                  {m.content}
                </div>
                {m.comparison?.rows?.length ? (
                  <CompareTable c={m.comparison} />
                ) : null}
                {m.products?.length ? (
                  <ul className="ap-asst-cards ap-no-scrollbar">
                    {m.products.slice(0, 6).map(p => (
                      <ProductMini key={String(p._id)} p={p} />
                    ))}
                  </ul>
                ) : null}
                {m.actions?.length ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {m.actions.map((a, j) =>
                      a.type === 'go' ? (
                        <Link
                          key={j}
                          href={resolveHref(a.href)}
                          onClick={() => setOpen(false)}
                          className="ap-asst-action"
                        >
                          {a.label}{' '}
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                        </Link>
                      ) : (
                        <button
                          key={j}
                          type="button"
                          onClick={() => runAction(a)}
                          className="ap-asst-action"
                        >
                          <BellRing className="h-3.5 w-3.5" aria-hidden /> Alert
                          me on a price drop
                        </button>
                      )
                    )}
                  </div>
                ) : null}
                {i === msgs.length - 1 && m.followUps?.length ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {m.followUps.map(f => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => send(f)}
                        className="ap-asst-chip"
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
            {isLoading ? (
              <div className="ap-asst-row">
                <div
                  className="ap-asst-bubble ap-asst-typing"
                  aria-label="Assistant is typing"
                >
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            ) : null}
          </div>

          <form
            className="border-t border-[#F0ECF2] px-3 pt-2.5 pb-3"
            onSubmit={e => {
              e.preventDefault();
              send(input);
            }}
          >
            <div className="flex items-end gap-2 rounded-2xl bg-[#F7F4F9] p-1.5 pl-3.5 ring-1 ring-transparent focus-within:ring-[#611192]">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                maxLength={600}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    send(input);
                  }
                }}
                placeholder={
                  page === 'checkout'
                    ? 'Ask about payment, delivery or returns…'
                    : 'Ask for a product, deal or comparison…'
                }
                aria-label="Message the shopping assistant"
                className="max-h-28 min-h-[38px] flex-1 resize-none bg-transparent py-2 text-[14px] outline-none placeholder:text-[#9A95A0]"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                aria-label="Send"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#611192] text-white transition disabled:bg-[#D9CFE0]"
              >
                <ArrowUp className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <p className="mt-1.5 flex items-center gap-1 px-1 text-[10.5px] text-[#8A888C]">
              <Lock className="h-3 w-3" aria-hidden /> Never share card details
              here. AI answers can be wrong; check the product page.
            </p>
          </form>
        </div>
      ) : null}
    </>
  );
}
