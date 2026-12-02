'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import axios from 'axios';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  Heart,
  MessageCircle,
  Pause,
  Play,
  Plus,
  Share2,
  ShoppingBag,
  Store,
  Volume2,
  VolumeX,
} from 'lucide-react';
import Image from '@/components/common/SafeImage';
import type { ReelsFilterParams } from '@/lib/slugs';
import { buildReelsUrl } from '@/lib/slugs';
import { canPostStories, compactCount, postStoryHref } from '@/lib/community';
import { PROVIDER_META, isExternal, playerUrl } from '@/lib/socialVideo';
import ProviderIcon from './ProviderIcon';
import ReelComments from './ReelComments';

export type ReelItem = {
  _id: string;
  slug: string;
  title: string;
  caption?: string;
  kind: string;
  tags?: string[];
  authorName?: string;
  /** sample reel from the demo seed */
  isDemo?: boolean;
  authorAvatar?: string;
  viewCount?: number;
  likeCount?: number;
  commentCount?: number;
  charityId?: string;
  charityName?: string | null;
  charityProfileImage?: string | null;
  media: {
    url: string;
    thumbnailUrl?: string;
    mediaType: string;
    source?: string;
    embedUrl?: string;
    externalId?: string;
    permalink?: string;
  };
  productId?: string;
  productSlug?: string | null;
};

type Topic = { id: string; label: string; tag?: string };

const TOPICS: Topic[] = [
  { id: 'all', label: 'For you' },
  { id: 'impact', label: 'Impact stories', tag: 'impact' },
  { id: 'thank-you', label: 'Thank-yous', tag: 'thank-you' },
  { id: 'food', label: 'Food relief', tag: 'food' },
  { id: 'healthcare', label: 'Healthcare', tag: 'healthcare' },
  { id: 'education', label: 'Education', tag: 'education' },
];

const KINDS = [
  { id: '', label: 'All' },
  { id: 'reel', label: 'Videos' },
  { id: 'photo', label: 'Photos' },
];

const isVideo = (r: ReelItem) =>
  !isExternal(r.media) &&
  (['video', 'reel'].includes(r.media?.mediaType) || r.kind === 'reel');

const API = process.env.NEXT_PUBLIC_API_URL;

interface ReelsFeedClientProps {
  initialItems: ReelItem[];
  initialFilters?: ReelsFilterParams;
}

/**
 * Full-screen reels. Native scroll-snap (no wheel hijacking): the reel that
 * fills most of the screen plays, the rest pause. Desktop adds a topic rail
 * and an action column; phones get an app-style overlay.
 */
export default function ReelsFeedClient({
  initialItems,
  initialFilters = {},
}: ReelsFeedClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession() || {};
  const scroller = useRef<HTMLDivElement>(null);
  const videos = useRef<Record<string, HTMLVideoElement | null>>({});

  const filters = useMemo(
    () => ({
      kind: searchParams?.get('kind') ?? initialFilters.kind ?? '',
      tag: searchParams?.get('tag') ?? initialFilters.tag ?? '',
      charityId:
        searchParams?.get('charityId') ?? initialFilters.charityId ?? '',
      item: searchParams?.get('item') ?? initialFilters.item ?? '',
    }),
    [searchParams, initialFilters]
  );

  const [items, setItems] = useState<ReelItem[]>(initialItems);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  // liked = this account's likes (from the server); counts = what everyone sees
  const [likes, setLikes] = useState<Record<string, boolean>>({});
  const [counts, setCounts] = useState<
    Record<string, { likes: number; comments: number }>
  >({});
  const [commentsFor, setCommentsFor] = useState<ReelItem | null>(null);
  const [authPrompt, setAuthPrompt] = useState<{
    id: string;
    action: 'like' | 'comment';
  } | null>(null);
  const [burst, setBurst] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const firstLoad = useRef(true);

  const token = (session as { token?: string } | null)?.token;
  const sessionUser = (session?.user || {}) as {
    id?: string;
    role?: string;
    charityId?: string;
  };
  // comments by charity staff are posted as their charity
  const myId =
    sessionUser.charityId && /CHARITY/.test(sessionUser.role || '')
      ? sessionUser.charityId
      : sessionUser.id;
  const isAdmin = /ADMIN/.test(sessionUser.role || '');

  useEffect(() => {
    setCounts(prev => {
      const next = { ...prev };
      items.forEach(r => {
        if (!next[r._id])
          next[r._id] = {
            likes: r.likeCount || 0,
            comments: r.commentCount || 0,
          };
      });
      return next;
    });
  }, [items]);

  // which of these reels this account has liked
  useEffect(() => {
    if (!token || !items.length) {
      setLikes({});
      return;
    }
    let cancelled = false;
    axios
      .get(`${API}/gallery/likes/mine`, {
        params: { ids: items.map(r => r._id).join(',') },
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(r => {
        if (cancelled) return;
        const map: Record<string, boolean> = {};
        (r.data?.liked || []).forEach((id: string) => (map[id] = true));
        setLikes(map);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [token, items]);

  // refetch when the filters change (the server already rendered the first set)
  useEffect(() => {
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }
    let cancelled = false;
    setLoading(true);
    axios
      .get(`${process.env.NEXT_PUBLIC_API_URL}/gallery`, {
        params: {
          limit: 24,
          ...(filters.kind ? { kind: filters.kind } : {}),
          ...(filters.tag ? { tag: filters.tag } : {}),
          ...(filters.charityId ? { charityId: filters.charityId } : {}),
        },
      })
      .then(r => !cancelled && setItems(r.data?.items || []))
      .catch(() => !cancelled && setItems([]))
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
        setActive(0);
        scroller.current?.scrollTo({ top: 0 });
      });
    return () => {
      cancelled = true;
    };
  }, [filters.kind, filters.tag, filters.charityId]);

  // the reel filling most of the viewport becomes active
  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const io = new IntersectionObserver(
      entries => {
        entries.forEach(e => {
          if (e.isIntersecting && e.intersectionRatio > 0.6)
            setActive(Number((e.target as HTMLElement).dataset.index));
        });
      },
      { root, threshold: [0.6] }
    );
    root.querySelectorAll('[data-reel]').forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  // play only the active video
  useEffect(() => {
    items.forEach((r, i) => {
      const v = videos.current[r._id];
      if (!v) return;
      v.muted = muted;
      if (i === active && !paused) v.play().catch(() => {});
      else v.pause();
    });
  }, [active, paused, muted, items]);

  const scrollTo = useCallback((i: number) => {
    const el = scroller.current?.querySelector<HTMLElement>(
      `[data-index="${i}"]`
    );
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  // deep link: /reels?item=<slug>
  useEffect(() => {
    if (!filters.item) return;
    const i = items.findIndex(r => r.slug === filters.item);
    if (i > 0)
      requestAnimationFrame(() =>
        scroller.current
          ?.querySelector<HTMLElement>(`[data-index="${i}"]`)
          ?.scrollIntoView()
      );
  }, [filters.item, items]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input, textarea, select')) return;
      if (e.key === 'Escape') setAuthPrompt(null);
      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        scrollTo(Math.min(active + 1, items.length - 1));
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault();
        scrollTo(Math.max(active - 1, 0));
      } else if (e.key === 'm') setMuted(m => !m);
      else if (e.key === ' ') {
        e.preventDefault();
        setPaused(p => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, items.length, scrollTo]);

  const loginHref = (slug?: string) =>
    `/auth/login?callbackUrl=${encodeURIComponent(buildReelsUrl({ item: slug }))}`;

  const toggleLike = async (id: string, force?: boolean) => {
    if (!token) {
      setAuthPrompt({ id, action: 'like' });
      return;
    }
    const was = Boolean(likes[id]);
    const want = force ?? !was;
    if (want === was) return;
    // optimistic, then reconcile with the server's count
    setLikes(prev => ({ ...prev, [id]: want }));
    setCounts(prev => ({
      ...prev,
      [id]: {
        likes: Math.max(0, (prev[id]?.likes || 0) + (want ? 1 : -1)),
        comments: prev[id]?.comments || 0,
      },
    }));
    try {
      const r = await axios.post(
        `${API}/gallery/${id}/like`,
        { liked: want },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setLikes(prev => ({ ...prev, [id]: r.data.liked }));
      setCounts(prev => ({
        ...prev,
        [id]: { likes: r.data.likeCount, comments: prev[id]?.comments || 0 },
      }));
    } catch {
      setLikes(prev => ({ ...prev, [id]: was }));
      setCounts(prev => ({
        ...prev,
        [id]: {
          likes: Math.max(0, (prev[id]?.likes || 0) + (want ? -1 : 1)),
          comments: prev[id]?.comments || 0,
        },
      }));
    }
  };

  const openComments = (r: ReelItem) => {
    setPaused(true);
    setCommentsFor(r);
  };

  const share = async (r: ReelItem) => {
    const url = `${window.location.origin}${buildReelsUrl({ item: r.slug })}`;
    const text = r.charityName
      ? `${r.title} · ${r.charityName} on Angelpage`
      : `${r.title} on Angelpage`;
    try {
      if (navigator.share) {
        await navigator.share({ title: r.title, text, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(r._id);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      /* dismissed */
    }
  };

  const setFilter = (next: Partial<ReelsFilterParams>) => {
    router.push(
      buildReelsUrl({
        kind: filters.kind || undefined,
        tag: filters.tag || undefined,
        charityId: filters.charityId || undefined,
        ...next,
      }),
      { scroll: false }
    );
  };

  const activeTopic =
    TOPICS.find(t => (t.tag || '') === filters.tag)?.id || 'all';
  const postHref = postStoryHref(session);

  return (
    <div className="fixed inset-0 z-[60] flex bg-[#0B0112] text-white">
      {/* desktop rail */}
      <aside className="flex w-[300px] shrink-0 flex-col border-r border-white/10 px-6 py-7 lg:w-[260px] md:hidden">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[13px] font-medium text-white/70 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back to Angelpage
        </Link>
        <p className="mt-8 font-primary text-[34px] leading-none">Reels</p>
        <p className="mt-3 text-[13.5px] leading-relaxed text-white/65">
          Real stories from the people and charities behind every sale.
        </p>

        <nav aria-label="Topics" className="mt-8">
          <p className="mb-2 text-[11px] font-semibold tracking-[0.14em] text-white/45 uppercase">
            Topics
          </p>
          <ul className="space-y-1">
            {TOPICS.map(t => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => setFilter({ tag: t.tag })}
                  aria-current={activeTopic === t.id ? 'true' : undefined}
                  className={`flex w-full items-center rounded-xl px-3 py-2.5 text-left text-[14px] transition ${activeTopic === t.id ? 'bg-white font-semibold text-[#0B0112]' : 'text-white/75 hover:bg-white/10 hover:text-white'}`}
                >
                  {t.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-6">
          <p className="mb-2 text-[11px] font-semibold tracking-[0.14em] text-white/45 uppercase">
            Show
          </p>
          <div
            role="radiogroup"
            className="grid grid-cols-3 gap-1 rounded-xl bg-white/10 p-1"
          >
            {KINDS.map(k => (
              <button
                key={k.id || 'all'}
                type="button"
                role="radio"
                aria-checked={filters.kind === k.id}
                onClick={() => setFilter({ kind: k.id || undefined })}
                className={`h-9 rounded-lg text-[13px] font-medium transition ${filters.kind === k.id ? 'bg-white text-[#0B0112]' : 'text-white/75 hover:text-white'}`}
              >
                {k.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-auto rounded-[20px] bg-gradient-to-br from-[#611192] to-[#3B055C] p-5">
          <p className="font-primary text-[20px] leading-snug">
            Share your story
          </p>
          <p className="mt-1.5 text-[13px] leading-snug text-white/80">
            {canPostStories(session)
              ? 'Upload a reel, or bring in videos from TikTok, Instagram or YouTube.'
              : 'Sellers, charities and the Angelpage team can post. Sign in to share yours.'}
          </p>
          <Link
            href={postHref}
            className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-[13.5px] font-semibold text-[#3B055C]"
          >
            <Plus className="h-4 w-4" aria-hidden />{' '}
            {canPostStories(session) ? 'Post a reel' : 'Sign in to post'}
          </Link>
        </div>
        <p className="mt-4 text-[11.5px] text-white/40">
          ↑ ↓ to browse · M to mute · Space to pause
        </p>
      </aside>

      {/* feed */}
      <div className="relative min-w-0 flex-1">
        {/* phone top bar */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 hidden bg-gradient-to-b from-black/60 to-transparent px-3 pt-[calc(10px+env(safe-area-inset-top))] pb-6 md:block">
          <div className="pointer-events-auto flex items-center gap-2">
            <Link
              href="/"
              aria-label="Back to Angelpage"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/35 backdrop-blur"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden />
            </Link>
            <div className="ap-no-scrollbar flex min-w-0 flex-1 gap-1.5 overflow-x-auto">
              {TOPICS.map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFilter({ tag: t.tag })}
                  className={`h-9 shrink-0 rounded-full px-3.5 text-[13px] font-medium backdrop-blur transition ${activeTopic === t.id ? 'bg-white text-[#0B0112]' : 'bg-black/35 text-white'}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <Link
              href={postHref}
              aria-label="Post a reel"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#611192]"
            >
              <Plus className="h-5 w-5" aria-hidden />
            </Link>
          </div>
        </div>

        {/* desktop up/down */}
        {items.length > 1 ? (
          <div className="absolute top-1/2 right-6 z-20 flex -translate-y-1/2 flex-col gap-2 md:hidden">
            <button
              type="button"
              onClick={() => scrollTo(Math.max(active - 1, 0))}
              disabled={active === 0}
              aria-label="Previous reel"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20 disabled:opacity-30"
            >
              <ChevronUp className="h-5 w-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => scrollTo(Math.min(active + 1, items.length - 1))}
              disabled={active >= items.length - 1}
              aria-label="Next reel"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20 disabled:opacity-30"
            >
              <ChevronDown className="h-5 w-5" aria-hidden />
            </button>
          </div>
        ) : null}

        <div
          ref={scroller}
          className={`ap-no-scrollbar h-dvh snap-y snap-mandatory overflow-y-auto overscroll-contain transition-opacity ${loading ? 'opacity-50' : ''}`}
        >
          {items.length === 0 ? (
            <div className="flex h-dvh flex-col items-center justify-center px-6 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-white/10">
                <Play className="h-7 w-7" aria-hidden />
              </span>
              <p className="mt-5 font-primary text-[28px]">
                {loading ? 'Loading stories…' : 'No stories here yet'}
              </p>
              {!loading ? (
                <>
                  <p className="mt-2 max-w-[360px] text-[14.5px] text-white/65">
                    Be the first to share what your sale, purchase or donation
                    made possible.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-2">
                    <Link
                      href={postHref}
                      className="inline-flex h-11 items-center gap-1.5 rounded-full bg-white px-5 text-[14px] font-semibold text-[#3B055C]"
                    >
                      <Plus className="h-4 w-4" aria-hidden /> Post a reel
                    </Link>
                    {filters.tag || filters.kind ? (
                      <button
                        type="button"
                        onClick={() =>
                          setFilter({ tag: undefined, kind: undefined })
                        }
                        className="h-11 rounded-full px-5 text-[14px] text-white ring-1 ring-white/30"
                      >
                        See all stories
                      </button>
                    ) : null}
                  </div>
                </>
              ) : null}
            </div>
          ) : (
            items.map((r, i) => {
              const video = isVideo(r);
              const liked = Boolean(likes[r._id]);
              const near = Math.abs(i - active) <= 1;
              const poster =
                r.media.thumbnailUrl ||
                (video || isExternal(r.media) ? undefined : r.media.url);
              const charityHref = r.charityId
                ? `/charity/find-a-charity/${r.charityId}`
                : null;
              const caption = r.caption || '';
              return (
                <section
                  key={r._id}
                  data-reel
                  data-index={i}
                  aria-label={r.title}
                  className="flex h-dvh snap-start snap-always items-center justify-center py-6 md:py-0"
                >
                  <div className="flex h-full items-end gap-4 md:w-full">
                    {/* card */}
                    <div
                      className="relative aspect-[9/16] h-full max-h-[calc(100dvh-48px)] overflow-hidden rounded-[28px] bg-[#1A0B26] shadow-[0_30px_80px_rgba(0,0,0,0.5)] md:aspect-auto md:max-h-none md:w-full md:rounded-none"
                      onDoubleClick={() => {
                        toggleLike(r._id, true);
                        if (!token) return;
                        setBurst(r._id);
                        setTimeout(() => setBurst(null), 700);
                      }}
                    >
                      {isExternal(r.media) ? (
                        i === active ? (
                          <>
                            {poster ? (
                              <Image
                                src={poster}
                                alt=""
                                fill
                                sizes="460px"
                                className="object-cover"
                              />
                            ) : null}
                            <iframe
                              key={`${r._id}-${muted}`}
                              src={playerUrl(r.media, {
                                autoplay: true,
                                muted,
                              })}
                              title={r.title}
                              className="absolute inset-0 h-full w-full border-0"
                              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                              allowFullScreen
                              referrerPolicy="strict-origin-when-cross-origin"
                              sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
                            />
                          </>
                        ) : poster ? (
                          <Image
                            src={poster}
                            alt=""
                            fill
                            sizes="460px"
                            className="object-cover"
                          />
                        ) : null
                      ) : video ? (
                        near ? (
                          <video
                            ref={el => {
                              videos.current[r._id] = el;
                            }}
                            src={r.media.url}
                            poster={poster}
                            className="h-full w-full object-cover"
                            loop
                            playsInline
                            muted={muted}
                            preload="metadata"
                            onClick={() => setPaused(p => !p)}
                          />
                        ) : poster ? (
                          <Image
                            src={poster}
                            alt=""
                            fill
                            sizes="460px"
                            className="object-cover"
                          />
                        ) : null
                      ) : (
                        <Image
                          src={r.media.url}
                          alt={r.title}
                          fill
                          sizes="(max-width: 991px) 100vw, 460px"
                          className="object-cover"
                          priority={i === 0}
                        />
                      )}

                      <span
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/20"
                        aria-hidden
                      />

                      {video && i === active && paused ? (
                        <button
                          type="button"
                          onClick={() => setPaused(false)}
                          aria-label="Play"
                          className="absolute inset-0 m-auto flex h-16 w-16 items-center justify-center rounded-full bg-black/45 backdrop-blur"
                        >
                          <Play className="ml-1 h-7 w-7" aria-hidden />
                        </button>
                      ) : null}

                      {isExternal(r.media) ? (
                        <a
                          href={r.media.permalink || r.media.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="absolute top-4 left-4 z-10 inline-flex h-8 items-center gap-1.5 rounded-full bg-black/45 px-3 text-[12px] font-medium text-white backdrop-blur md:top-[calc(64px+env(safe-area-inset-top))]"
                        >
                          <ProviderIcon
                            provider={r.media.source}
                            className="h-3.5 w-3.5"
                          />{' '}
                          Watch on {PROVIDER_META[r.media.source].short}
                        </a>
                      ) : null}

                      {burst === r._id ? (
                        <Heart
                          className="pointer-events-none absolute inset-0 m-auto h-24 w-24 animate-ping fill-white text-white"
                          aria-hidden
                        />
                      ) : null}

                      {/* info */}
                      <div
                        className={`absolute inset-x-0 bottom-0 p-5 pr-20 ${isExternal(r.media) ? 'pointer-events-none [&_a]:pointer-events-auto [&_button]:pointer-events-auto' : ''} md:pb-[calc(28px+env(safe-area-inset-bottom))]`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-white/20 ring-2 ring-white/70">
                            {r.charityProfileImage || r.authorAvatar ? (
                              <Image
                                src={
                                  (r.charityProfileImage ||
                                    r.authorAvatar) as string
                                }
                                alt=""
                                fill
                                sizes="36px"
                                className="object-cover"
                              />
                            ) : null}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[14px] font-semibold">
                              {r.charityName ||
                                r.authorName ||
                                'Angelpage community'}
                              {r.isDemo ? (
                                <span className="ml-2 inline-flex rounded-full bg-white/20 px-2 py-0.5 align-middle text-[10px] font-semibold tracking-[0.12em] uppercase">
                                  Sample
                                </span>
                              ) : null}
                            </p>
                            {r.charityName && r.authorName ? (
                              <p className="truncate text-[12px] text-white/70">
                                by {r.authorName}
                              </p>
                            ) : null}
                          </div>
                        </div>
                        <p className="mt-3 text-[15px] font-semibold leading-snug">
                          {r.title}
                        </p>
                        {caption ? (
                          <button
                            type="button"
                            onClick={() =>
                              setExpanded(x => ({ ...x, [r._id]: !x[r._id] }))
                            }
                            className={`mt-1 block text-left text-[13.5px] leading-snug text-white/85 ${expanded[r._id] ? '' : 'line-clamp-2'}`}
                          >
                            {caption}
                          </button>
                        ) : null}
                        {r.tags?.length ? (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {r.tags.slice(0, 3).map(t => (
                              <button
                                key={t}
                                type="button"
                                onClick={() => setFilter({ tag: t })}
                                className="rounded-full bg-white/15 px-2.5 py-1 text-[11.5px] font-medium backdrop-blur hover:bg-white/25"
                              >
                                #{t}
                              </button>
                            ))}
                          </div>
                        ) : null}
                        {r.productSlug ? (
                          <Link
                            href={`/product/${r.productSlug}`}
                            className="mt-3.5 inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[13.5px] font-semibold text-[#0B0112]"
                          >
                            <ShoppingBag
                              className="h-4 w-4 text-[#611192]"
                              aria-hidden
                            />{' '}
                            Shop this item
                          </Link>
                        ) : null}
                      </div>

                      {/* phone actions (overlay) */}
                      <div className="absolute right-3 bottom-[calc(28px+env(safe-area-inset-bottom))] hidden flex-col items-center gap-4 md:flex">
                        <ActionButtons
                          r={r}
                          liked={liked}
                          video={video}
                          muted={muted}
                          copied={copied === r._id}
                          charityHref={charityHref}
                          likeCount={counts[r._id]?.likes || 0}
                          commentCount={counts[r._id]?.comments || 0}
                          onLike={() => toggleLike(r._id)}
                          onComment={() => openComments(r)}
                          onShare={() => share(r)}
                          onMute={() => setMuted(m => !m)}
                        />
                      </div>
                    </div>

                    {/* desktop actions (beside the card) */}
                    <div className="flex flex-col items-center gap-4 pb-4 md:hidden">
                      <ActionButtons
                        r={r}
                        liked={liked}
                        video={video}
                        muted={muted}
                        copied={copied === r._id}
                        charityHref={charityHref}
                        likeCount={counts[r._id]?.likes || 0}
                        commentCount={counts[r._id]?.comments || 0}
                        onLike={() => toggleLike(r._id)}
                        onComment={() => openComments(r)}
                        onShare={() => share(r)}
                        onMute={() => setMuted(m => !m)}
                      />
                      {video ? (
                        <button
                          type="button"
                          onClick={() => setPaused(p => !p)}
                          aria-label={paused ? 'Play' : 'Pause'}
                          className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20"
                        >
                          {paused ? (
                            <Play className="h-5 w-5" aria-hidden />
                          ) : (
                            <Pause className="h-5 w-5" aria-hidden />
                          )}
                        </button>
                      ) : null}
                    </div>
                  </div>
                </section>
              );
            })
          )}
        </div>
      </div>

      {commentsFor ? (
        <ReelComments
          key={commentsFor._id}
          itemId={commentsFor._id}
          title={commentsFor.title}
          token={token}
          myId={myId}
          isAdmin={isAdmin}
          loginHref={loginHref(commentsFor.slug)}
          onClose={() => {
            setCommentsFor(null);
            setPaused(false);
          }}
          onCount={n =>
            setCounts(prev => ({
              ...prev,
              [commentsFor._id]: {
                likes: prev[commentsFor._id]?.likes || 0,
                comments: n,
              },
            }))
          }
        />
      ) : null}

      {authPrompt ? (
        <div
          className="absolute inset-0 z-[70] flex items-end justify-center p-4 sm:p-0"
          role="dialog"
          aria-modal="true"
          aria-label="Sign in"
        >
          <div
            aria-hidden
            onClick={() => setAuthPrompt(null)}
            className="absolute inset-0 bg-black/55"
          />
          <div className="relative mb-6 w-full max-w-[400px] rounded-[24px] bg-white p-6 text-center text-[#0B0112] shadow-[0_30px_80px_rgba(0,0,0,0.45)] sm:mb-0 sm:max-w-none sm:rounded-b-none sm:pb-[calc(24px+env(safe-area-inset-bottom))]">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F2E8F8]">
              <Heart
                className="h-6 w-6 fill-[#FF4D7E] text-[#FF4D7E]"
                aria-hidden
              />
            </span>
            <p className="mt-3 font-primary text-[24px] leading-tight">
              Sign in to{' '}
              {authPrompt.action === 'like' ? 'like this story' : 'comment'}
            </p>
            <p className="mt-1.5 text-[14px] text-[#5C5560]">
              Anyone can watch. Likes, comments and posting need a free account.
            </p>
            <div className="mt-5 flex gap-3">
              <Link
                href={loginHref(items.find(x => x._id === authPrompt.id)?.slug)}
                className="flex h-12 flex-1 items-center justify-center rounded-full bg-[#611192] text-[15px] font-semibold text-white"
              >
                Sign in
              </Link>
              <Link
                href={`/auth/register?callbackUrl=${encodeURIComponent(buildReelsUrl({ item: items.find(x => x._id === authPrompt.id)?.slug }))}`}
                className="flex h-12 flex-1 items-center justify-center rounded-full text-[15px] font-semibold ring-1 ring-[#E2DDE5]"
              >
                Create account
              </Link>
            </div>
            <button
              type="button"
              onClick={() => setAuthPrompt(null)}
              className="mt-3 text-[14px] font-medium text-[#5C5560] hover:text-[#0B0112]"
            >
              Not now
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ActionButtons({
  r,
  liked,
  video,
  muted,
  copied,
  charityHref,
  likeCount,
  commentCount,
  onLike,
  onComment,
  onShare,
  onMute,
}: {
  r: ReelItem;
  liked: boolean;
  video: boolean;
  muted: boolean;
  copied: boolean;
  charityHref: string | null;
  likeCount: number;
  commentCount: number;
  onLike: () => void;
  onComment: () => void;
  onShare: () => void;
  onMute: () => void;
}) {
  const btn =
    'flex h-12 w-12 items-center justify-center rounded-full bg-white/10 backdrop-blur transition hover:bg-white/20 md:bg-black/35';
  const views = compactCount(r.viewCount);
  return (
    <>
      <div className="flex flex-col items-center gap-1">
        <button
          type="button"
          onClick={onLike}
          aria-pressed={liked}
          aria-label={liked ? 'Unlike' : 'Like'}
          className={btn}
        >
          <Heart
            className={`h-6 w-6 transition ${liked ? 'scale-110 fill-[#FF4D7E] text-[#FF4D7E]' : ''}`}
            aria-hidden
          />
        </button>
        <span className="text-[11.5px] font-medium text-white/80">
          {likeCount ? compactCount(likeCount) : liked ? 'Liked' : 'Like'}
        </span>
      </div>
      <div className="flex flex-col items-center gap-1">
        <button
          type="button"
          onClick={onComment}
          aria-label="Comments"
          className={btn}
        >
          <MessageCircle className="h-6 w-6" aria-hidden />
        </button>
        <span className="text-[11.5px] font-medium text-white/80">
          {commentCount ? compactCount(commentCount) : 'Comment'}
        </span>
      </div>
      <div className="flex flex-col items-center gap-1">
        <button
          type="button"
          onClick={onShare}
          aria-label="Share"
          className={btn}
        >
          {copied ? (
            <Check className="h-6 w-6" aria-hidden />
          ) : (
            <Share2 className="h-6 w-6" aria-hidden />
          )}
        </button>
        <span className="text-[11.5px] font-medium text-white/80">
          {copied ? 'Copied' : 'Share'}
        </span>
      </div>
      {charityHref ? (
        <div className="flex flex-col items-center gap-1">
          <Link
            href={charityHref}
            aria-label={`Visit ${r.charityName || 'the charity'}`}
            className={btn}
          >
            <Store className="h-6 w-6" aria-hidden />
          </Link>
          <span className="text-[11.5px] font-medium text-white/80">
            Charity
          </span>
        </div>
      ) : null}
      {video ? (
        <div className="flex flex-col items-center gap-1">
          <button
            type="button"
            onClick={onMute}
            aria-label={muted ? 'Unmute' : 'Mute'}
            className={btn}
          >
            {muted ? (
              <VolumeX className="h-6 w-6" aria-hidden />
            ) : (
              <Volume2 className="h-6 w-6" aria-hidden />
            )}
          </button>
          <span className="text-[11.5px] font-medium text-white/80">
            {muted ? 'Sound off' : 'Sound on'}
          </span>
        </div>
      ) : null}
      {views ? (
        <div className="flex flex-col items-center gap-1 text-white/70">
          <Eye className="h-5 w-5" aria-hidden />
          <span className="text-[11.5px] font-medium">{views}</span>
        </div>
      ) : null}
    </>
  );
}
