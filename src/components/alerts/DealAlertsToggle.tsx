'use client';

import React from 'react';
import Link from 'next/link';
import { BellRing, Check } from 'lucide-react';
import { useSession } from 'next-auth/react';
import {
  useGetMyAlertsQuery,
  useSetDealAlertsMutation,
} from '@/store/api/angelpageApi';
import { ToastService } from '@/components/elements/notifications/ToastService';

/** Opt in/out of deal and seasonal-offer notifications (in-app and phone push). */
export default function DealAlertsToggle({
  compact = false,
}: {
  compact?: boolean;
}) {
  const { status } = useSession() || {};
  const signedIn = status === 'authenticated';
  const { data } = useGetMyAlertsQuery(undefined, { skip: !signedIn });
  const [setDealAlerts, { isLoading }] = useSetDealAlertsMutation();
  const on = Boolean(data?.dealAlerts);

  const btn =
    'inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-semibold transition disabled:opacity-60';

  if (!signedIn) {
    return (
      <Link
        href="/auth/login?callbackUrl=/deals"
        className={`${btn} bg-[#0B0112] text-white hover:bg-[#2A1838]`}
      >
        <BellRing className="h-4 w-4" aria-hidden />{' '}
        {compact ? 'Get deal alerts' : 'Sign in for deal alerts'}
      </Link>
    );
  }
  return (
    <button
      type="button"
      disabled={isLoading}
      aria-pressed={on}
      onClick={async () => {
        try {
          await setDealAlerts(!on).unwrap();
          ToastService.success(
            on
              ? 'Deal alerts turned off'
              : 'You’ll hear about new deals and seasonal offers'
          );
        } catch {
          ToastService.error('Could not update deal alerts. Try again.');
        }
      }}
      className={`${btn} ${on ? 'bg-[#E8F6EF] text-[#0F5132] ring-1 ring-[#BFE6D2]' : 'bg-[#0B0112] text-white hover:bg-[#2A1838]'}`}
    >
      {on ? (
        <Check className="h-4 w-4" aria-hidden />
      ) : (
        <BellRing className="h-4 w-4" aria-hidden />
      )}
      {on ? 'Deal alerts on' : 'Get deal alerts'}
    </button>
  );
}
