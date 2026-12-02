'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { Lock, ShieldCheck } from 'lucide-react';
import Image from '@/components/common/SafeImage';
import { formatMarketMoney } from '@/lib/marketPreference';
import { useLocale } from '@/i18n/LocaleProvider';

const firstImage = item => {
  const imgs = item?.productId?.images || item?.images || [];
  const first = imgs[0];
  if (!first) return '/images/products/card-placeholder-image.webp';
  return typeof first === 'string' ? first : first.url || first.src;
};

const OrderSummary = ({ order }) => {
  const { locale } = useLocale();
  const money = amount => formatMarketMoney(Number(amount) || 0, locale);
  const products = order?.products || [];

  const totals = useMemo(
    () =>
      products.reduce(
        (acc, item) => ({
          charity: acc.charity + (Number(item.charityProfit) || 0),
          platform: acc.platform + (Number(item.adminFee) || 0),
          seller: acc.seller + (Number(item.sellerProfit) || 0),
        }),
        { charity: 0, platform: 0, seller: 0 }
      ),
    [products]
  );

  const subtotal =
    Number(order?.totalAmount) ||
    products.reduce(
      (s, i) => s + (Number(i.price) || 0) * (Number(i.quantity) || 1),
      0
    );
  const shipping = Number(order?.shipmentCost) || 0;
  const grand = Number(order?.grandTotal) || subtotal + shipping;
  const split = [
    { label: 'Charity', value: totals.charity, color: '#611192' },
    { label: 'Seller', value: totals.seller, color: '#B07FD0' },
    { label: 'AngelPage', value: totals.platform, color: '#D9C7E6' },
  ].filter(s => s.value > 0);
  const splitSum = split.reduce((s, x) => s + x.value, 0) || 1;
  const count = products.reduce((s, i) => s + (Number(i.quantity) || 1), 0);

  return (
    <aside className="basket-page-right-cont min-w-0">
      <div className="sticky top-28 rounded-[28px] border border-[#ECE7EF] bg-white p-6 shadow-[0_18px_50px_-30px_rgba(59,5,92,0.35)] sm:rounded-[22px] sm:p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="ap-display text-[22px] text-[#0B0112]">Order summary</h2>
          <span className="text-[13px] text-[#6b6573]">
            {count} {count === 1 ? 'item' : 'items'}
          </span>
        </div>

        <ul className="mt-5 space-y-4">
          {products.map((item, index) => {
            const name = item.name || item.productId?.name || 'Item';
            const slug = item.productId?.slug;
            const qty = Number(item.quantity) || 1;
            const thumb = (
              <span className="relative block h-[68px] w-[68px] shrink-0 overflow-hidden rounded-2xl bg-[#F5F1F7]">
                <Image
                  src={firstImage(item)}
                  alt=""
                  fill
                  sizes="68px"
                  className="object-cover"
                />
                {qty > 1 ? (
                  <span className="absolute right-1 top-1 rounded-full bg-[#0B0112] px-1.5 text-[11px] font-semibold text-white">
                    ×{qty}
                  </span>
                ) : null}
              </span>
            );
            return (
              <li key={item._id || index} className="flex gap-3">
                {slug ? <Link href={`/product/${slug}`}>{thumb}</Link> : thumb}
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-[14px] font-semibold leading-snug text-[#0B0112]">
                    {name}
                  </p>
                  {item.productId?.brand ? (
                    <p className="text-[12px] text-[#6b6573]">{item.productId.brand}</p>
                  ) : null}
                  {Number(item.charityProfit) > 0 ? (
                    <span className="mt-1 inline-flex rounded-full bg-[#F2E8F8] px-2 py-0.5 text-[11px] font-semibold text-[#611192]">
                      {money(item.charityProfit)} to{' '}
                      {item.charity?.charityName || 'charity'}
                    </span>
                  ) : null}
                </div>
                <p className="text-[14px] font-semibold text-[#0B0112]">
                  {money((Number(item.price) || 0) * qty)}
                </p>
              </li>
            );
          })}
        </ul>

        <dl className="mt-6 space-y-2 border-t border-[#F0EBF3] pt-5 text-[14px]">
          <div className="flex justify-between">
            <dt className="text-[#6b6573]">Subtotal</dt>
            <dd className="text-[#0B0112]">{money(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#6b6573]">Delivery</dt>
            <dd className="text-[#0B0112]">
              {shipping > 0 ? money(shipping) : 'Arranged by seller'}
            </dd>
          </div>
          <div className="flex items-baseline justify-between border-t border-[#F0EBF3] pt-4">
            <dt className="text-[15px] font-semibold text-[#0B0112]">Total paid</dt>
            <dd className="ap-display text-[30px] leading-none text-[#0B0112]">
              {money(grand)}
            </dd>
          </div>
        </dl>

        {split.length > 0 ? (
          <div className="mt-6 rounded-2xl bg-[#FBF8FD] p-4">
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#6b6573]">
              Where your money goes
            </p>
            <div
              className="mt-3 flex h-2.5 gap-[2px] overflow-hidden rounded-full"
              role="img"
              aria-label={split.map(s => `${s.label} ${money(s.value)}`).join(', ')}
            >
              {split.map(s => (
                <span
                  key={s.label}
                  style={{ width: `${(s.value / splitSum) * 100}%`, background: s.color }}
                />
              ))}
            </div>
            <ul className="mt-3 space-y-1.5 text-[13px]">
              {split.map(s => (
                <li key={s.label} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#3d3845]">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ background: s.color }}
                    />
                    {s.label}
                  </span>
                  <span className="font-medium text-[#0B0112]">{money(s.value)}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <ul className="mt-5 space-y-2 text-[12px] text-[#6b6573]">
          <li className="flex items-center gap-2">
            <Lock className="h-3.5 w-3.5 text-[#611192]" aria-hidden /> Paid securely with
            Stripe
          </li>
          <li className="flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-[#611192]" aria-hidden /> Held until
            your item arrives
          </li>
        </ul>
      </div>
    </aside>
  );
};

export default OrderSummary;
