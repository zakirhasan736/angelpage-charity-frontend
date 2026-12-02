'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { Loader2, MessageCircle, Send, Trash2, X } from 'lucide-react';
import Image from '@/components/common/SafeImage';

const API = process.env.NEXT_PUBLIC_API_URL;
const MAX = 500;

export type ReelComment = {
  _id: string;
  authorId?: string;
  body: string;
  authorName: string;
  authorAvatar?: string;
  authorRole?: string;
  createdAt: string;
};

const ago = (iso: string) => {
  const s = Math.max(1, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'just now';
  const m = s / 60;
  if (m < 60) return `${Math.floor(m)}m`;
  const h = m / 60;
  if (h < 24) return `${Math.floor(h)}h`;
  const d = h / 24;
  if (d < 7) return `${Math.floor(d)}d`;
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Comments for one reel. Everyone can read; writing needs an account.
 * A bottom sheet on phones, a side panel on larger screens.
 */
export default function ReelComments({
  itemId,
  title,
  token,
  myId,
  isAdmin,
  loginHref,
  onClose,
  onCount,
}: {
  itemId: string;
  title: string;
  token?: string;
  myId?: string;
  isAdmin?: boolean;
  loginHref: string;
  onClose: () => void;
  onCount: (n: number) => void;
}) {
  const [comments, setComments] = useState<ReelComment[]>([]);
  const [total, setTotal] = useState(0);
  const [next, setNext] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  const load = useCallback(
    async (before?: string | null) => {
      setLoading(true);
      setError('');
      try {
        const r = await axios.get(`${API}/gallery/${itemId}/comments`, {
          params: before ? { before } : {},
        });
        setComments(prev =>
          before ? [...prev, ...(r.data.comments || [])] : r.data.comments || []
        );
        setTotal(r.data.total || 0);
        setNext(r.data.nextBefore || null);
      } catch {
        setError("Comments didn't load. Try again.");
      } finally {
        setLoading(false);
      }
    },
    [itemId]
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    panel.current?.focus();
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = text.trim();
    if (!body || !token || sending) return;
    setSending(true);
    setError('');
    try {
      const r = await axios.post(
        `${API}/gallery/${itemId}/comments`,
        { body },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setComments(prev => [r.data.comment, ...prev]);
      setTotal(r.data.commentCount);
      onCount(r.data.commentCount);
      setText('');
    } catch (err) {
      const msg = axios.isAxiosError(err) ? err.response?.data?.message : '';
      setError(msg || "Your comment didn't post. Try again.");
    } finally {
      setSending(false);
    }
  };

  const remove = async (c: ReelComment) => {
    if (!token) return;
    try {
      const r = await axios.delete(
        `${API}/gallery/${itemId}/comments/${c._id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setComments(prev => prev.filter(x => x._id !== c._id));
      setTotal(r.data.commentCount);
      onCount(r.data.commentCount);
    } catch {
      setError("That comment couldn't be deleted.");
    }
  };

  return (
    <div
      className="absolute inset-0 z-[70] flex justify-end md:items-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Comments on ${title}`}
    >
      <div
        aria-hidden
        onClick={onClose}
        className="absolute inset-0 bg-black/50"
      />
      <div
        ref={panel}
        tabIndex={-1}
        className="relative flex h-full w-[400px] flex-col bg-[#14021F] text-white shadow-[-20px_0_60px_rgba(0,0,0,0.45)] outline-none md:h-[72dvh] md:w-full md:rounded-t-[24px]"
      >
        <div className="mx-auto mt-2.5 hidden h-1.5 w-10 rounded-full bg-white/20 md:block" />
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <p className="text-[16px] font-semibold">
            Comments{' '}
            <span className="text-white/50">
              {total ? total.toLocaleString('en-US') : ''}
            </span>
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comments"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
          >
            <X className="h-4.5 w-4.5" aria-hidden />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          {loading && !comments.length ? (
            <div className="flex justify-center py-10 text-white/60">
              <Loader2
                className="h-5 w-5 animate-spin"
                aria-label="Loading comments"
              />
            </div>
          ) : !comments.length ? (
            <div className="flex flex-col items-center py-12 text-center text-white/60">
              <MessageCircle className="h-8 w-8" aria-hidden />
              <p className="mt-3 text-[15px] font-medium text-white/85">
                No comments yet
              </p>
              <p className="mt-1 text-[13px]">
                Be the first to say something kind.
              </p>
            </div>
          ) : (
            <ul className="space-y-5">
              {comments.map(c => {
                const mine =
                  Boolean(myId) && String(c.authorId) === String(myId);
                return (
                  <li key={c._id} className="group flex gap-3">
                    <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-white/10">
                      {c.authorAvatar ? (
                        <Image
                          src={c.authorAvatar}
                          alt=""
                          fill
                          sizes="36px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-[13px] font-semibold text-white/80">
                          {(c.authorName || '?').charAt(0).toUpperCase()}
                        </span>
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] text-white/55">
                        <span className="font-semibold text-white/90">
                          {c.authorName || 'Member'}
                        </span>
                        {c.authorRole === 'CHARITY' ? (
                          <span className="ml-1.5 rounded-full bg-[#611192] px-1.5 py-px text-[10px] font-semibold text-white">
                            Charity
                          </span>
                        ) : null}
                        <span className="ml-2">{ago(c.createdAt)}</span>
                      </p>
                      <p className="mt-0.5 text-[14px] leading-relaxed break-words whitespace-pre-line text-white/90">
                        {c.body}
                      </p>
                    </div>
                    {token && (mine || isAdmin) ? (
                      <button
                        type="button"
                        onClick={() => remove(c)}
                        aria-label="Delete comment"
                        className="h-8 w-8 shrink-0 rounded-full text-white/40 opacity-0 transition group-hover:opacity-100 hover:bg-white/10 hover:text-white focus:opacity-100"
                      >
                        <Trash2 className="mx-auto h-4 w-4" aria-hidden />
                      </button>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
          {next ? (
            <button
              type="button"
              onClick={() => load(next)}
              disabled={loading}
              className="mx-auto mt-5 block rounded-full px-4 py-2 text-[13px] font-medium text-white/70 ring-1 ring-white/20 hover:text-white"
            >
              {loading ? 'Loading…' : 'Show older comments'}
            </button>
          ) : null}
        </div>

        <div className="border-t border-white/10 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
          {error ? (
            <p className="mb-2 text-[12.5px] text-[#FF9AB5]" role="alert">
              {error}
            </p>
          ) : null}
          {token ? (
            <form onSubmit={send} className="flex items-end gap-2">
              <label className="sr-only" htmlFor={`comment-${itemId}`}>
                Add a comment
              </label>
              <textarea
                id={`comment-${itemId}`}
                value={text}
                onChange={e => setText(e.target.value.slice(0, MAX))}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    (e.currentTarget.form as HTMLFormElement)?.requestSubmit();
                  }
                }}
                rows={1}
                placeholder="Add a comment…"
                className="max-h-28 min-h-11 flex-1 resize-none rounded-2xl border-0 bg-white/10 px-4 py-3 text-[14px] text-white outline-none placeholder:text-white/45 focus:ring-2 focus:ring-[#B57BE0]"
              />
              <button
                type="submit"
                disabled={!text.trim() || sending}
                aria-label="Post comment"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#611192] transition hover:bg-[#7A1FB5] disabled:opacity-40"
              >
                {sending ? (
                  <Loader2 className="h-4.5 w-4.5 animate-spin" aria-hidden />
                ) : (
                  <Send className="h-4.5 w-4.5" aria-hidden />
                )}
              </button>
            </form>
          ) : (
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/[0.06] px-4 py-3">
              <p className="text-[13.5px] text-white/75">
                Sign in to join the conversation.
              </p>
              <Link
                href={loginHref}
                className="inline-flex h-10 shrink-0 items-center rounded-full bg-white px-4 text-[13.5px] font-semibold text-[#0B0112]"
              >
                Sign in
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
