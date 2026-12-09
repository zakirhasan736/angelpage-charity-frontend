'use client';

import React from 'react';
import {
  HeartHandshake,
  ShoppingBag,
  Store,
  UserRound,
  BadgeCheck,
} from 'lucide-react';
import type { OriginType, ProductOrigin } from '@/lib/productOrigin';

/** One colour per origin: a dot/tint so shoppers learn them at a glance. */
export const ORIGIN_TONE: Record<
  OriginType,
  { fg: string; bg: string; dot: string }
> = {
  amazon: { fg: '#3D2A00', bg: '#FFF4DE', dot: '#F59E0B' },
  ebay: { fg: '#0B3A7A', bg: '#E9F1FF', dot: '#2563EB' },
  store: { fg: '#2A2730', bg: '#F1EFF3', dot: '#6B6672' },
  charity: { fg: '#5B0E86', bg: '#F5EEFA', dot: '#611192' },
  seller: { fg: '#0F5132', bg: '#E8F6EF', dot: '#10B981' },
  angelpage: { fg: '#3B055C', bg: '#F5EEFA', dot: '#611192' },
};

const ICONS: Record<OriginType, React.ComponentType<{ className?: string }>> = {
  amazon: ShoppingBag,
  ebay: ShoppingBag,
  store: Store,
  charity: HeartHandshake,
  seller: UserRound,
  angelpage: BadgeCheck,
};

/** Short chip label: partner name, or what kind of seller it is. */
export function originChipLabel(o: ProductOrigin) {
  if (o.type === 'amazon') return 'Amazon';
  if (o.type === 'ebay') return 'eBay';
  if (o.type === 'store')
    return o.label.length > 16 ? 'Partner store' : o.label;
  if (o.type === 'charity') return 'Charity shop';
  if (o.type === 'seller') return 'Seller';
  return 'Angelpage';
}

export default function OriginBadge({
  origin,
  size = 'sm',
  className = '',
}: {
  origin: ProductOrigin;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const tone = ORIGIN_TONE[origin.type];
  const Icon = ICONS[origin.type];
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1 rounded-full font-semibold whitespace-nowrap ${
        size === 'md' ? 'h-7 px-2.5 text-[12.5px]' : 'h-6 px-2 text-[11px]'
      } ${className}`}
      style={{ color: tone.fg, background: tone.bg }}
      title={
        origin.partner
          ? `Sold by ${origin.label}`
          : `Sold on Angelpage by ${origin.label}`
      }
    >
      <Icon className={size === 'md' ? 'h-3.5 w-3.5' : 'h-3 w-3'} aria-hidden />
      <span className="truncate">{originChipLabel(origin)}</span>
    </span>
  );
}
