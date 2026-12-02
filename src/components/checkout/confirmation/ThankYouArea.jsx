'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Copy,
  HeartHandshake,
  Mail,
  MapPin,
  PackageCheck,
  PlayCircle,
  Truck,
  UserRound,
} from 'lucide-react';
import Image from '@/components/common/SafeImage';
import { formatMarketMoney } from '@/lib/marketPreference';
import { useLocale } from '@/i18n/LocaleProvider';
import { buildReelsUrl } from '@/lib/slugs';

const shortOrderRef = order =>
  order?.orderNumber || String(order?._id || '').slice(-8).toUpperCase();

const ThankYouArea = ({ order, guestEmail, isGuestOrder }) => {
  const { locale } = useLocale();
  const money = amount => formatMarketMoney(Number(amount) || 0, locale);
  const [copied, setCopied] = useState(false);

  const address = order?.shippingAddress || {};
  const email = guestEmail || order?.guestEmail || address.email;
  const products = order?.products || [];
  const ref = shortOrderRef(order);

  const charities = useMemo(() => {
    const map = new Map();
    products.forEach(item => {
      const charity = item.charity || item.productId?.charity;
      if (!charity) return;
      const key = String(charity._id || charity.charityName);
      const prev = map.get(key);
      map.set(key, {
        ...charity,
        amount: (prev?.amount || 0) + (Number(item.charityProfit) || 0),
      });
    });
    return [...map.values()];
  }, [products]);

  const charityTotal = charities.reduce((sum, c) => sum + c.amount, 0);
  const primary = charities[0];

  const registerHref = email
    ? `/auth/register?email=${encodeURIComponent(email)}&from=guest-checkout`
    : '/auth/register';
  const loginHref = email
    ? `/auth/login?callbackUrl=${encodeURIComponent('/user/account')}&email=${encodeURIComponent(email)}`
    : '/auth/login';
  const reelsHref = buildReelsUrl({
    kind: 'reel',
    tag: 'impact',
    ...(primary?._id ? { charityId: String(primary._id) } : {}),
  });

  const copyRef = async () => {
    try {
      await navigator.clipboard.writeText(ref);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  const placedOn = order?.createdAt
    ? new Date(order.createdAt).toLocaleDateString(locale || 'en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  const steps = [
    { icon: Check, title: 'Order placed', body: placedOn || 'Just now', done: true },
    {
      icon: PackageCheck,
      title: 'Seller packs it',
      body: 'You’ll get an email when it’s dispatched.',
    },
    {
      icon: Truck,
      title: 'On its way',
      body: 'Tracking appears in your order once it ships.',
    },
    {
      icon: HeartHandshake,
      title: 'Charity gets paid',
      body: 'Payment is released once your item arrives.',
    },
  ];

  const cityLine = [
    address.city,
    [address.state, address.postcode || address.postCode].filter(Boolean).join(' '),
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="order-confirmed-screen-thankyou-wrapper min-w-0">
      {/* Hero */}
      <section className="ap-confirm-hero relative overflow-hidden rounded-[28px] bg-[#3B055C] px-9 py-10 text-white sm:rounded-[22px] sm:px-6 sm:py-8">
        <div className="relative z-[1]">
          <span className="ap-confirm-tick flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#611192]">
            <Check className="h-7 w-7" strokeWidth={3} aria-hidden />
          </span>
          <p className="mt-6 text-[12px] font-semibold uppercase tracking-[0.18em] text-white/70">
            Order confirmed
          </p>
          <h1 className="ap-display mt-2 text-[40px] leading-[1.1] text-white sm:text-[30px]">
            Thank you{address.name ? `, ${String(address.name).split(' ')[0]}` : ''}!
          </h1>
          <p className="mt-3 max-w-[520px] text-[15px] leading-relaxed text-white/80">
            {charityTotal > 0
              ? `Your purchase just sent ${money(charityTotal)} to ${primary?.charityName || 'charity'}${charities.length > 1 ? ` and ${charities.length - 1} more` : ''}.`
              : 'Your purchase is confirmed and supports verified charities.'}{' '}
            {email ? (
              <>
                A receipt is on its way to <strong className="text-white">{email}</strong>.
              </>
            ) : null}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={copyRef}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[13px] font-medium text-white transition hover:bg-white/20"
            >
              Order #{ref}
              {copied ? (
                <Check className="h-4 w-4" aria-hidden />
              ) : (
                <Copy className="h-4 w-4 opacity-70" aria-hidden />
              )}
              <span className="sr-only">{copied ? 'Copied' : 'Copy order number'}</span>
            </button>
            {placedOn ? (
              <span className="text-[13px] text-white/60">Placed {placedOn}</span>
            ) : null}
          </div>
        </div>
      </section>

      {/* Impact */}
      {charities.length > 0 && (
        <section className="mt-6 rounded-[24px] border border-[#E9DDF1] bg-white p-6 sm:p-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="ap-display text-[22px] text-[#0B0112]">Your impact</h2>
            <Link
              href={reelsHref}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#611192] hover:underline"
            >
              <PlayCircle className="h-4 w-4" aria-hidden /> See their work
            </Link>
          </div>
          <ul className="mt-4 space-y-3">
            {charities.map(c => (
              <li
                key={String(c._id || c.charityName)}
                className="flex items-center gap-3 rounded-2xl bg-[#F8F2FB] p-3"
              >
                <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-white">
                  <Image
                    src={c.profileImage || '/images/products/card-placeholder-image.webp'}
                    alt=""
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold text-[#0B0112]">
                    {c.charityName || 'Verified charity'}
                  </span>
                  <span className="block text-[12px] text-[#6b6573]">
                    Paid once your item arrives
                  </span>
                </span>
                <span className="ap-display text-[20px] text-[#611192]">
                  {money(c.amount)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* What happens next */}
      <section className="mt-6 rounded-[24px] border border-[#ECE7EF] bg-white p-6 sm:p-5">
        <h2 className="ap-display text-[22px] text-[#0B0112]">What happens next</h2>
        <ol className="ap-confirm-steps" style={{ marginTop: 20 }}>
          {steps.map(({ icon: Icon, title, body, done }) => (
            <li key={title} className={done ? 'is-done' : ''}>
              <span className="ap-confirm-steps__dot">
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <span>
                <span className="block text-[15px] font-semibold text-[#0B0112]">
                  {title}
                </span>
                <span className="block text-[13px] text-[#6b6573]">{body}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* Delivery + contact */}
      <section className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-1">
        <div className="rounded-[24px] border border-[#ECE7EF] bg-white p-5">
          <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#6b6573]">
            <MapPin className="h-4 w-4 text-[#611192]" aria-hidden /> Delivering to
          </p>
          <p className="mt-3 text-[15px] font-semibold text-[#0B0112]">{address.name}</p>
          {address.address ? (
            <p className="text-[14px] text-[#3d3845]">{address.address}</p>
          ) : null}
          {cityLine ? <p className="text-[14px] text-[#3d3845]">{cityLine}</p> : null}
          {address.country ? (
            <p className="text-[14px] text-[#3d3845]">{address.country}</p>
          ) : null}
        </div>
        <div className="rounded-[24px] border border-[#ECE7EF] bg-white p-5">
          <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#6b6573]">
            <Mail className="h-4 w-4 text-[#611192]" aria-hidden /> Updates sent to
          </p>
          <p className="mt-3 break-all text-[15px] font-semibold text-[#0B0112]">
            {email || 'Your account email'}
          </p>
          <p className="mt-1 text-[13px] text-[#6b6573]">
            Questions about delivery? Reply to your receipt email and we&apos;ll help.
          </p>
        </div>
      </section>

      {/* Guest → account */}
      {isGuestOrder && email ? (
        <section className="mt-6 flex items-start gap-5 rounded-[24px] border border-[#611192]/25 bg-[#F2E8F8] p-6 sm:flex-col sm:p-5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#611192]">
            <UserRound className="h-6 w-6" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[16px] font-semibold text-[#0B0112]">
              Track this order in your account
            </p>
            <p className="mt-1 text-[14px] text-[#4a4452]">
              Create an account with <strong>{email}</strong> and this order is waiting
              for you, with tracking, saved addresses and faster checkout next time.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={registerHref} className="ap-confirm-btn ap-confirm-btn--primary">
                Create account
              </Link>
              <Link href={loginHref} className="ap-confirm-btn">
                Sign in
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/shop" className="ap-confirm-btn ap-confirm-btn--primary">
          Keep shopping
        </Link>
        <Link href="/" className="ap-confirm-btn">
          Back to home
        </Link>
      </div>
    </div>
  );
};

export default ThankYouArea;
