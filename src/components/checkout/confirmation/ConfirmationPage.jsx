'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { PackageSearch } from 'lucide-react';
import CheckoutLoaderScreen from '../loader/Loader';
import { useSession } from 'next-auth/react';
import ThankYouArea from './ThankYouArea';
import OrderSummary from './OrderSummary';

const ConfirmationPage = () => {
  const { orderid } = useParams() || {};
  const searchParams = useSearchParams();
  const guestEmail = searchParams?.get('email') || '';
  const guestTokenParam = searchParams?.get('guestToken') || '';
  const { data: session } = useSession() || {};
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState(null);
  const [orderAddressinfo, setOrderAddressinfo] = useState(null);
  const [fetchError, setFetchError] = useState('');

  const fetchOrderDetails = async () => {
    if (!orderid) {
      setFetchError('Order ID not found.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setFetchError('');

    try {
      const api = process.env.NEXT_PUBLIC_API_URL;
      const isGuestLookup = !session?.token && guestEmail;
      const guestToken =
        guestTokenParam ||
        (typeof window !== 'undefined' && orderid
          ? sessionStorage.getItem(`guest-order-token-${orderid}`)
          : '') ||
        '';

      const url = isGuestLookup
        ? `${api}/order/guest-confirmation/${orderid}?email=${encodeURIComponent(guestEmail)}&guestToken=${encodeURIComponent(guestToken)}`
        : `${api}/order/${orderid}`;

      const response = await fetch(url, {
        ...(session?.token
          ? { headers: { Authorization: `Bearer ${session.token}` } }
          : {}),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || err.message || 'Failed to fetch order.');
      }

      const { order: orderData } = await response.json();
      if (!orderData?.products) {
        throw new Error('Invalid order data.');
      }

      setOrder(orderData);
      setOrderAddressinfo(orderData);
    } catch (error) {
      setFetchError(
        error instanceof Error ? error.message : 'Could not load order details.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.token || (guestEmail && (guestTokenParam || orderid))) {
      fetchOrderDetails();
    } else if (session === null && !guestEmail) {
      setLoading(false);
      setFetchError(
        'Sign in or use the confirmation link from your checkout email to view this order.'
      );
    }
  }, [session, orderid, guestEmail, guestTokenParam]);

  if (loading) {
    return (
      <div className="ap-confirm loader-page-screen h-[80vh]">
        <CheckoutLoaderScreen loading={loading} />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="ap-confirm custom-container max-w-[560px] py-24 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F2E8F8] text-[#611192]">
          <PackageSearch className="h-7 w-7" aria-hidden />
        </div>
        <h1 className="ap-display mt-5 text-[30px] leading-tight text-[#0B0112]">
          We couldn&apos;t open this order
        </h1>
        <p className="mt-3 text-[15px] text-[#5d5866]">{fetchError}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/auth/login" className="ap-confirm-btn ap-confirm-btn--primary">
            Sign in
          </Link>
          <Link href="/" className="ap-confirm-btn">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="ap-confirm order-confirmation-page-main-wrapper bg-[#FBF8FD] pb-20 sm:pb-28">
      <div className="custom-container max-w-[1120px] pt-10 sm:pt-6">
        <div className="grid grid-cols-[minmax(0,1fr)_400px] gap-8 md:grid-cols-1">
          <ThankYouArea
            order={order}
            guestEmail={guestEmail}
            isGuestOrder={order?.isGuestOrder}
          />
          <OrderSummary order={order} />
        </div>
      </div>
    </div>
  );
};

export default ConfirmationPage;
