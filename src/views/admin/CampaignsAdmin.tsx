'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { CalendarDays, Megaphone, Plus, Save } from 'lucide-react';
import { Btn, EmptyState, RowSkeleton } from '@/components/dashboard/DashKit';
import { ToastService } from '@/components/elements/notifications/ToastService';

type Campaign = {
  _id: string;
  key: string;
  name: string;
  kind: string;
  markets: string[];
  eventDate: string;
  startsAt: string;
  endsAt: string;
  headline?: string;
  blurb?: string;
  keywords?: string[];
  dateNote?: string;
  active: boolean;
  builtIn?: boolean;
  announcedAt?: string;
};

const day = (iso?: string) =>
  iso ? new Date(iso).toISOString().slice(0, 10) : '';
const MARKETS = ['US', 'CA', 'GB'];
const KINDS = ['religious', 'national', 'shopping', 'seasonal', 'community'];

function status(c: Campaign) {
  const now = Date.now();
  if (!c.active) return { label: 'Off', cls: 'bg-[#F1EFF3] text-[#6B6672]' };
  if (Date.parse(c.startsAt) <= now && Date.parse(c.endsAt) >= now)
    return { label: 'Live', cls: 'bg-[#E8F6EF] text-[#0F5132]' };
  if (Date.parse(c.endsAt) < now)
    return { label: 'Ended', cls: 'bg-[#F1EFF3] text-[#6B6672]' };
  return { label: 'Scheduled', cls: 'bg-[#EEF3FF] text-[#1D4ED8]' };
}

/**
 * Seasonal campaigns: festivals, holidays and shopping events. Built-in dates
 * come from the calendar; adjust them here (e.g. when Eid is confirmed by moon
 * sighting), switch campaigns off, add your own and push them to subscribers.
 */
export default function CampaignsAdmin() {
  const { data: session } = useSession() || {};
  const api = process.env.NEXT_PUBLIC_API_URL;
  const headers = useMemo(
    () => ({ Authorization: `Bearer ${session?.token}` }),
    [session?.token]
  );
  const [items, setItems] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Partial<Campaign>>({});
  const [showPast, setShowPast] = useState(false);

  const load = useCallback(async () => {
    if (!session?.token) return;
    try {
      setLoading(true);
      const res = await axios.get(`${api}/campaigns/admin/all`, { headers });
      setItems(res.data.campaigns || []);
    } catch {
      ToastService.error('Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  }, [api, headers, session?.token]);
  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    try {
      const body = {
        ...draft,
        keywords: Array.isArray(draft.keywords)
          ? draft.keywords
          : String(draft.keywords || '')
              .split(',')
              .map(s => s.trim())
              .filter(Boolean),
      };
      if (editing === 'new')
        await axios.post(`${api}/campaigns/admin`, body, { headers });
      else
        await axios.put(`${api}/campaigns/admin/${editing}`, body, { headers });
      ToastService.success('Campaign saved');
      setEditing(null);
      load();
    } catch (e: any) {
      ToastService.error(e?.response?.data?.message || 'Could not save');
    }
  };
  const toggle = async (c: Campaign) => {
    await axios.put(
      `${api}/campaigns/admin/${c._id}`,
      { active: !c.active },
      { headers }
    );
    load();
  };
  const announce = async (c: Campaign) => {
    try {
      const res = await axios.post(
        `${api}/campaigns/admin/${c._id}/announce`,
        {},
        { headers }
      );
      ToastService.success(`Sent to ${res.data.sent} deal-alert subscribers`);
      load();
    } catch {
      ToastService.error('Could not send');
    }
  };

  const visible = items.filter(
    c => showPast || Date.parse(c.endsAt) >= Date.now()
  );
  const input =
    'h-10 w-full rounded-xl border border-[#E2DDE5] px-3 text-[13.5px] outline-none focus:border-[#611192]';

  const form = (
    <div className="grid grid-cols-2 gap-3 rounded-2xl bg-[#FAF8FB] p-4 ring-1 ring-[#ECE8EE] max-[767px]:grid-cols-1">
      <label className="text-[12px] font-medium text-[#5D5866]">
        Name
        <input
          className={input}
          value={draft.name || ''}
          onChange={e => setDraft(d => ({ ...d, name: e.target.value }))}
        />
      </label>
      <label className="text-[12px] font-medium text-[#5D5866]">
        Type
        <select
          className={input}
          value={draft.kind || 'seasonal'}
          onChange={e => setDraft(d => ({ ...d, kind: e.target.value }))}
        >
          {KINDS.map(k => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </label>
      <label className="text-[12px] font-medium text-[#5D5866]">
        Event day
        <input
          type="date"
          className={input}
          value={day(draft.eventDate)}
          onChange={e => setDraft(d => ({ ...d, eventDate: e.target.value }))}
        />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="text-[12px] font-medium text-[#5D5866]">
          Shop opens
          <input
            type="date"
            className={input}
            value={day(draft.startsAt)}
            onChange={e => setDraft(d => ({ ...d, startsAt: e.target.value }))}
          />
        </label>
        <label className="text-[12px] font-medium text-[#5D5866]">
          Shop closes
          <input
            type="date"
            className={input}
            value={day(draft.endsAt)}
            onChange={e => setDraft(d => ({ ...d, endsAt: e.target.value }))}
          />
        </label>
      </div>
      <label className="col-span-2 text-[12px] font-medium text-[#5D5866] max-[767px]:col-span-1">
        Headline
        <input
          className={input}
          value={draft.headline || ''}
          onChange={e => setDraft(d => ({ ...d, headline: e.target.value }))}
        />
      </label>
      <label className="col-span-2 text-[12px] font-medium text-[#5D5866] max-[767px]:col-span-1">
        Search words (comma separated: what products to show)
        <input
          className={input}
          value={
            Array.isArray(draft.keywords)
              ? draft.keywords.join(', ')
              : draft.keywords || ''
          }
          onChange={e =>
            setDraft(d => ({
              ...d,
              keywords: e.target.value as unknown as string[],
            }))
          }
        />
      </label>
      <fieldset className="text-[12px] font-medium text-[#5D5866]">
        Markets (none = all)
        <div className="mt-1 flex gap-3">
          {MARKETS.map(m => (
            <label
              key={m}
              className="flex items-center gap-1.5 text-[13px] text-[#0B0112]"
            >
              <input
                type="checkbox"
                checked={(draft.markets || []).includes(m)}
                onChange={e =>
                  setDraft(d => ({
                    ...d,
                    markets: e.target.checked
                      ? [...(d.markets || []), m]
                      : (d.markets || []).filter(x => x !== m),
                  }))
                }
              />
              {m}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex items-end justify-end gap-2">
        <Btn variant="ghost" size="sm" onClick={() => setEditing(null)}>
          Cancel
        </Btn>
        <Btn size="sm" icon={Save} onClick={save}>
          Save
        </Btn>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 max-[767px]:flex-col max-[767px]:items-start">
        <div>
          <h2 className="font-primary text-[24px] text-[#0B0112]">
            Seasonal campaigns
          </h2>
          <p className="text-[13px] text-[#5D5866]">
            Festivals, holidays and sales shown on the homepage and /deals.
            Lunar dates (Ramadan, Eid, Puja, Diwali) are expected dates: confirm
            them here.
          </p>
        </div>
        <div className="flex gap-2">
          <Btn variant="ghost" size="sm" onClick={() => setShowPast(v => !v)}>
            {showPast ? 'Hide past' : 'Show past'}
          </Btn>
          <Btn
            size="sm"
            icon={Plus}
            onClick={() => {
              setEditing('new');
              setDraft({ kind: 'seasonal', markets: [] });
            }}
          >
            New campaign
          </Btn>
        </div>
      </div>

      {editing === 'new' ? form : null}

      {loading ? (
        <RowSkeleton />
      ) : !visible.length ? (
        <EmptyState
          icon={CalendarDays}
          title="No campaigns"
          body="Add one to show a seasonal shop."
        />
      ) : (
        <ul className="space-y-2">
          {visible.map(c => {
            const st = status(c);
            return (
              <li
                key={c._id}
                className="rounded-2xl border border-[#ECE8EE] bg-white p-4"
              >
                <div className="flex items-center gap-3 max-[767px]:flex-wrap">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${st.cls}`}
                  >
                    {st.label}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold text-[#0B0112]">
                      {c.name}{' '}
                      <span className="text-[12px] font-normal text-[#8A888C]">
                        · {c.kind}
                      </span>
                    </p>
                    <p className="text-[12.5px] text-[#5D5866]">
                      {day(c.eventDate)} · shop {day(c.startsAt)} →{' '}
                      {day(c.endsAt)} ·{' '}
                      {c.markets?.length ? c.markets.join(', ') : 'All markets'}
                      {c.announcedAt ? ' · announced' : ''}
                    </p>
                  </div>
                  <Btn variant="ghost" size="sm" onClick={() => toggle(c)}>
                    {c.active ? 'Switch off' : 'Switch on'}
                  </Btn>
                  <Btn
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditing(c._id);
                      setDraft(c);
                    }}
                  >
                    Edit
                  </Btn>
                  <Btn
                    variant="ghost"
                    size="sm"
                    icon={Megaphone}
                    onClick={() => announce(c)}
                  >
                    Notify
                  </Btn>
                </div>
                {editing === c._id ? <div className="mt-3">{form}</div> : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
