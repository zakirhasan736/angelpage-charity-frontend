'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import Link from 'next/link';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  ChevronDown,
  CreditCard,
  HeartHandshake,
  Loader2,
  Lock,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Truck,
  UserRound,
} from 'lucide-react';
import Image from '@/components/common/SafeImage';
import CheckoutItems from './CheckoutItems';
import ShippingAddress from './ShippingAddress';
import PaymentMethodsArea from './PaymentMethods';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import axios from 'axios';
import { useSession } from 'next-auth/react';
import { ToastService } from '@/components/elements/notifications/ToastService';
import {
  fetchCart,
  hydrateGuestCart,
  clearGuestCart,
} from '../../store/cartSlice';
import ShippingCarriersModal from './ShippingCarriersModal';
import GuestPaymentMethods from './GuestPaymentMethods';
import { storeGuestOrderToken } from '@/utils/guestOrderToken';
import { toStripeCountryCode, getAddressPostcode } from '@/utils/ukValidation';
import { calculateProfitSplit } from '@/lib/profitSplit';
import {
  formatMarketMoney,
  preferredCountryName,
} from '@/lib/marketPreference';
import { useLocale } from '@/i18n/LocaleProvider';

const cartLineSplit = item => {
  const total = (item?.quantity || 0) * (item?.productId?.price || 0);
  const pct = item?.productId?.sellerSharePercent ?? 0;
  return calculateProfitSplit(total, pct);
};

const CARD_ELEMENT_OPTIONS = {
  hidePostalCode: true,
  style: {
    base: {
      fontSize: '16px',
      fontFamily: 'Poppins, system-ui, sans-serif',
      color: '#0B0112',
      iconColor: '#611192',
      '::placeholder': { color: '#9A95A0' },
    },
    invalid: { color: '#B42318', iconColor: '#B42318' },
  },
};

const resolveCharityId = product => {
  const charity = product?.charity;
  if (!charity) return null;
  if (typeof charity === 'string') return charity;
  return charity._id || charity.id || null;
};

const resolveSellerId = product => {
  const seller = product?.seller;
  if (!seller) return null;
  if (typeof seller === 'string') return seller;
  return seller._id || seller.id || null;
};

const buildShippingAddressPayload = (address, guestEmail, guestName) => {
  if (!address) return null;
  return {
    name: address.name || guestName?.trim() || '',
    address: address.address,
    city: address.city,
    state: address.state,
    country: address.country,
    postcode: getAddressPostcode(address),
    email: address.email || guestEmail?.trim() || '',
  };
};

const BasketPage = () => {
  const dispatch = useDispatch();
  const { locale } = useLocale();
  const money = amount => formatMarketMoney(amount, locale);
  const { data: session } = useSession() || {};
  const userId = session?.user?.id;
  const token = session?.token;
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

  const cartItems = useSelector(state => state.cart.items);
  const cartStatus = useSelector(state => state.cart.status);

  const [selectedAddress, setSelectedAddress] = useState(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
  const [loading, setLoading] = useState(false);
  const [productTotal, setProductTotal] = useState(0);
  const [shipmentCost, setShipmentCost] = useState(0);
  const [shippingSelection, setShippingSelection] = useState({
    carrierCode: '',
    serviceCode: '',
  });
  const [showShippingModal, setShowShippingModal] = useState(false);
  const [cardComplete, setCardComplete] = useState(false);
  const [cardError, setCardError] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestName, setGuestName] = useState('');

  const isGuestCheckout = !session?.user?.id;
  const grandTotal = productTotal + shipmentCost;

  // Fetch cart
  useEffect(() => {
    if (userId && token) {
      dispatch(fetchCart({ userId, token }))
        .unwrap()
        .catch(error => console.error('Error fetching cart:', error));
    } else {
      dispatch(hydrateGuestCart());
    }
  }, [userId, token, dispatch]);

  // Calculate totals
  useEffect(() => {
    const total = cartItems.reduce(
      (sum, item) => sum + item.quantity * item.productId.price,
      0
    );
    setProductTotal(total);
  }, [cartItems]);

  // Guest: default billing from shipping when no saved payment method
  useEffect(() => {
    if (!isGuestCheckout || !selectedAddress) return;
    if (selectedPaymentMethod?.id?.startsWith?.('guest-pm-')) return;
    setSelectedPaymentMethod({
      nameAccountHolder: guestName.trim() || selectedAddress.name || '',
      billingAddress: {
        name: selectedAddress.name || guestName.trim() || '',
        address: selectedAddress.address || '',
        city: selectedAddress.city || '',
        country: selectedAddress.country || preferredCountryName(),
        postCode: getAddressPostcode(selectedAddress),
      },
    });
  }, [isGuestCheckout, selectedAddress, guestName]);

  const handlePayment = async () => {
    if (!stripe || !elements) {
      ToastService.error('Stripe is still loading...');
      return;
    }

    if (!selectedAddress) {
      ToastService.error('Please select a shipping address.');
      return;
    }

    if (isGuestCheckout) {
      if (!guestEmail.trim() || !guestName.trim()) {
        ToastService.error(
          'Please enter your name and email for guest checkout.'
        );
        return;
      }
    }

    const billingSource =
      selectedPaymentMethod?.billingAddress || selectedAddress || {};
    const postalCode =
      getAddressPostcode(billingSource) ||
      getAddressPostcode(selectedAddress) ||
      '';
    const billingLine1 =
      billingSource.address || selectedAddress?.address || '';
    const billingCity = billingSource.city || selectedAddress?.city || '';

    if (!postalCode) {
      ToastService.error(
        'Add a ZIP or postcode to your billing or delivery address.'
      );
      return;
    }

    if (!billingLine1 || !billingCity) {
      ToastService.error('Please complete your billing or shipping address.');
      return;
    }

    if (!selectedPaymentMethod && !isGuestCheckout) {
      ToastService.error('Please select a payment method.');
      return;
    }

    setLoading(true);

    try {
      const guestPaymentMethod = {
        nameAccountHolder:
          selectedPaymentMethod?.nameAccountHolder || guestName.trim(),
        accountNumber: 'stripe',
        expiryDate: 'N/A',
        cvvNumber: 'N/A',
        useShippingAsBilling: true,
        billingAddress: {
          name:
            selectedPaymentMethod?.billingAddress?.name ||
            selectedAddress.name ||
            guestName.trim(),
          address:
            selectedPaymentMethod?.billingAddress?.address ||
            selectedAddress.address,
          city:
            selectedPaymentMethod?.billingAddress?.city || selectedAddress.city,
          country:
            selectedPaymentMethod?.billingAddress?.country ||
            selectedAddress.country,
          postCode:
            selectedPaymentMethod?.billingAddress?.postCode ||
            getAddressPostcode(selectedAddress),
        },
      };

      const orderPayload = {
        ...(isGuestCheckout
          ? { guestEmail: guestEmail.trim(), guestName: guestName.trim() }
          : { buyerId: userId }),
        products: cartItems.map(item => {
          const lineTotal = item.quantity * item.productId.price;
          const split = cartLineSplit(item);
          return {
            productId: item.productId._id || item.productId,
            name: item.productId.name,
            price: item.productId.price,
            quantity: item.quantity,
            weight: item.productId.weight,
            dimensions: item.productId.dimensions,
            seller: resolveSellerId(item.productId),
            charity: resolveCharityId(item.productId),
            totalProductCost: lineTotal,
            charityProfit: split.charityProfit,
            sellerProfit: split.sellerProfit,
            adminFee: split.platformFee,
          };
        }),
        totalAmount: productTotal,
        shipmentCost,
        grandTotal,
        carrierCode: shippingSelection.carrierCode || null,
        serviceCode: shippingSelection.serviceCode || null,
        shippingAddress: buildShippingAddressPayload(
          selectedAddress,
          guestEmail,
          guestName
        ),
        paymentMethod: isGuestCheckout
          ? guestPaymentMethod
          : selectedPaymentMethod,
      };

      const orderEndpoint = isGuestCheckout
        ? `${API_BASE_URL}/order/guest-create`
        : `${API_BASE_URL}/order/create`;

      const response = await axios.post(orderEndpoint, orderPayload, {
        ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
      });

      if (response.status !== 201) {
        throw new Error('Order creation failed.');
      }

      const { clientSecret, order, guestAccessToken } = response.data;

      const guestToken = guestAccessToken || '';
      if (isGuestCheckout && guestToken && order?._id) {
        storeGuestOrderToken(order._id, guestToken);
      }

      const guestAuthConfig =
        isGuestCheckout && guestToken
          ? { headers: { 'X-Guest-Order-Token': guestToken } }
          : token
            ? { headers: { Authorization: `Bearer ${token}` } }
            : undefined;

      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: {
            name:
              selectedPaymentMethod?.nameAccountHolder ||
              selectedAddress?.name ||
              guestName.trim() ||
              'Customer',
            ...(isGuestCheckout && guestEmail.trim()
              ? { email: guestEmail.trim() }
              : {}),
            address: {
              line1: billingLine1,
              city: billingCity,
              postal_code: postalCode,
              country: toStripeCountryCode(
                billingSource.country || selectedAddress?.country
              ),
            },
          },
        },
      });

      if (result.error) {
        await axios.post(
          `${API_BASE_URL}/order/update-order-status`,
          {
            orderId: order._id,
            status: 'OrderPlaced',
            paymentStatus: 'Failed',
            paymentConfirmed: false,
            ...(isGuestCheckout && guestToken ? { guestToken } : {}),
          },
          guestAuthConfig ||
            (token
              ? { headers: { Authorization: `Bearer ${token}` } }
              : undefined)
        );
        ToastService.error(result.error.message);
        return;
      }

      if (result.paymentIntent?.status === 'succeeded') {
        await axios.post(
          `${API_BASE_URL}/order/update-order-status`,
          {
            orderId: order._id,
            status: 'OrderConfirmed',
            paymentStatus: 'Paid',
            paymentConfirmed: true,
            paymentIntentId: result.paymentIntent.id,
            paymentConfirmedAt: result.paymentIntent.created * 1000,
            ...(isGuestCheckout && guestToken ? { guestToken } : {}),
          },
          guestAuthConfig ||
            (token
              ? { headers: { Authorization: `Bearer ${token}` } }
              : undefined)
        );
        if (isGuestCheckout) {
          dispatch(clearGuestCart());
        }
      }

      ToastService.success('Payment successful!');
      const confirmUrl = isGuestCheckout
        ? `/checkout/confirmation/${order._id}?email=${encodeURIComponent(guestEmail.trim())}${guestToken ? `&guestToken=${encodeURIComponent(guestToken)}` : ''}`
        : `/checkout/confirmation/${order._id}`;
      router.push(confirmUrl);
    } catch (error) {
      console.error('Order error:', error.response?.data || error.message);
      ToastService.error('Failed to create order.');
    } finally {
      setLoading(false);
    }
  };

  const totalProductPrice = cartItems.reduce((acc, item) => {
    return acc + item.quantity * item.productId.price;
  }, 0);

  const cartTotals = cartItems.reduce(
    (acc, item) => {
      const split = cartLineSplit(item);
      return {
        charity: acc.charity + split.charityProfit,
        platform: acc.platform + split.platformFee,
        seller: acc.seller + split.sellerProfit,
      };
    },
    { charity: 0, platform: 0, seller: 0 }
  );

  const charityProfit = cartTotals.charity;
  const adminFee = cartTotals.platform;
  const sellerProfit = cartTotals.seller;

  const isCartLoading = cartStatus === 'loading';
  const isCartEmpty = !isCartLoading && cartItems.length === 0;

  // what is still needed before paying (drives the step ticks and the hint)
  const emailOk = /^\S+@\S+\.\S+$/.test(guestEmail.trim());
  const contactDone = !isGuestCheckout || (guestName.trim() && emailOk);
  const addressDone = Boolean(selectedAddress);
  const billingDone = isGuestCheckout || Boolean(selectedPaymentMethod);
  const missing = [
    !contactDone && 'your name and email',
    !addressDone && 'a delivery address',
    !billingDone && 'billing details',
    !cardComplete && 'card details',
  ].filter(Boolean);
  const readyToPay = missing.length === 0 && !loading && Boolean(stripe);
  const steps = [
    { label: 'Details', done: contactDone },
    { label: 'Delivery', done: addressDone },
    { label: 'Payment', done: billingDone && cardComplete },
  ];
  const itemCount = cartItems.reduce((n, i) => n + (i.quantity || 0), 0);
  const shareOf = n =>
    totalProductPrice > 0
      ? Math.max(0, Math.round((n / totalProductPrice) * 100))
      : 0;

  const payLabel = loading ? 'Processing…' : `Pay ${money(grandTotal)}`;
  const PayButton = ({ className = '' }) => (
    <button
      type="button"
      onClick={handlePayment}
      disabled={!readyToPay}
      className={`inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#611192] text-[16px] font-semibold text-white shadow-[0_12px_28px_rgba(97,17,146,0.28)] transition hover:bg-[#4C0D73] disabled:cursor-not-allowed disabled:bg-[#B9A4C8] disabled:shadow-none ${className}`}
    >
      {loading ? (
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
      ) : (
        <Lock className="h-4.5 w-4.5" aria-hidden />
      )}
      {payLabel}
    </button>
  );

  const summary = (
    <div className="overflow-hidden rounded-[28px] bg-white shadow-[0_1px_0_rgba(11,1,18,0.04),0_20px_50px_rgba(59,5,92,0.08)] ring-1 ring-[#EEE8F1]">
      <div className="px-6 pt-6 pb-4 sm:px-5">
        <h2 className="text-[13px] font-semibold tracking-[0.14em] text-[#8A888C] uppercase">
          Order summary
        </h2>
        <ul className="mt-4 space-y-3">
          {cartItems.slice(0, 4).map(item => (
            <li key={item.productId?._id} className="flex items-center gap-3">
              <span className="relative h-14 w-12 shrink-0 overflow-hidden rounded-xl bg-[#F6EEFA]">
                {item.productId?.images?.[0]?.url ? (
                  <Image
                    src={item.productId.images[0].url}
                    alt=""
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                ) : null}
                {item.quantity > 1 ? (
                  <span className="absolute top-0.5 right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0B0112] px-1 text-[10px] font-semibold text-white">
                    {item.quantity}
                  </span>
                ) : null}
              </span>
              <span className="min-w-0 flex-1 truncate text-[14px] text-[#2A2330]">
                {item.productId?.name}
              </span>
              <span className="text-[14px] font-medium text-[#0B0112] tabular-nums">
                {money(item.quantity * item.productId?.price)}
              </span>
            </li>
          ))}
          {cartItems.length > 4 ? (
            <li className="text-[13px] text-[#6B686E]">
              and {cartItems.length - 4} more
            </li>
          ) : null}
        </ul>

        <dl className="mt-5 space-y-2.5 border-t border-[#F0EBF2] pt-4 text-[14px]">
          <div className="flex justify-between">
            <dt className="text-[#5C5560]">
              Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})
            </dt>
            <dd className="text-[#0B0112] tabular-nums">
              {money(totalProductPrice)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#5C5560]">Delivery</dt>
            <dd className="text-[#0B0112] tabular-nums">
              {shippingSelection.carrierCode
                ? money(shipmentCost)
                : 'Arranged by seller'}
            </dd>
          </div>
          <div className="flex items-baseline justify-between border-t border-[#F0EBF2] pt-3">
            <dt className="text-[16px] font-semibold text-[#0B0112]">Total</dt>
            <dd className="font-primary text-[30px] leading-none text-[#0B0112] tabular-nums">
              {money(grandTotal)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mx-4 mb-4 rounded-[20px] bg-gradient-to-br from-[#3B055C] to-[#611192] p-4 text-white sm:mx-3">
        <p className="flex items-center gap-2 text-[15px] font-semibold text-white!">
          <HeartHandshake className="h-5 w-5" aria-hidden />
          {money(charityProfit)} goes to charity
        </p>
        <div
          className="mt-3 flex h-2 overflow-hidden rounded-full bg-white/15"
          aria-hidden
        >
          <span className="flex-1 bg-white" />
          {sellerProfit > 0 ? (
            <span
              className="ml-[2px] bg-[#6FE0C3]"
              style={{ width: `${shareOf(sellerProfit)}%` }}
            />
          ) : null}
          <span
            className="ml-[2px] bg-[#F7C77E]"
            style={{ width: `${shareOf(adminFee)}%` }}
          />
        </div>
        <dl className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-white/80">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-white" aria-hidden />
            <dt>Charity {shareOf(charityProfit)}%</dt>
          </div>
          {sellerProfit > 0 ? (
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#6FE0C3]" aria-hidden />
              <dt>Seller {money(sellerProfit)}</dt>
            </div>
          ) : null}
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#F7C77E]" aria-hidden />
            <dt>Angelpage fee {money(adminFee)}</dt>
          </div>
        </dl>
      </div>

      <div className="px-6 pb-6 sm:hidden">
        <PayButton />
        {missing.length && !loading ? (
          <p className="mt-2.5 text-center text-[12.5px] text-[#6B686E]">
            Add {missing.join(', ').replace(/, ([^,]*)$/, ' and $1')} to
            continue.
          </p>
        ) : null}
        <ul className="mt-4 space-y-2 text-[12.5px] text-[#5C5560]">
          <li className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#00977A]" aria-hidden />{' '}
            Secure card payment by Stripe
          </li>
          <li className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[#00977A]" aria-hidden /> Payment held
            until your items arrive
          </li>
          <li className="flex items-center gap-2">
            <BadgeCheck className="h-4 w-4 text-[#00977A]" aria-hidden /> Every
            charity is verified
          </li>
        </ul>
      </div>
    </div>
  );

  return (
    <div className="ap-checkout min-h-[70vh] bg-[#FAF8FB] pb-16 sm:pb-[calc(190px+env(safe-area-inset-bottom))]">
      <div className="custom-container max-w-[1180px] pt-8 sm:pt-5">
        {isCartEmpty ? (
          <div className="mx-auto my-10 max-w-[480px] rounded-[28px] bg-white px-8 py-14 text-center ring-1 ring-[#EEE8F1]">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F2E8F8]">
              <ShoppingBag className="h-6 w-6 text-[#611192]" aria-hidden />
            </span>
            <h1 className="mt-4 font-primary text-[30px] text-[#0B0112]">
              Your basket is empty
            </h1>
            <p className="mt-2 text-[15px] text-[#6B686E]">
              Find something you love; every purchase funds a charity.
            </p>
            <Link
              href="/product"
              className="mt-6 inline-flex h-12 items-center rounded-full bg-[#611192] px-6 text-[15px] font-semibold text-white"
            >
              Browse the shop
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <Link
                  href="/product"
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6B686E] hover:text-[#611192]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden /> Keep shopping
                </Link>
                <h1 className="mt-2 font-primary text-[40px] leading-none text-[#0B0112] md:text-[34px] sm:text-[30px]">
                  Checkout
                </h1>
              </div>
              <ol
                className="flex items-center gap-2 text-[13px] sm:w-full sm:gap-1 sm:text-[12px]"
                aria-label="Checkout progress"
              >
                {steps.map((st, i) => (
                  <li
                    key={st.label}
                    className={`flex items-center gap-2 sm:gap-1.5 ${i < steps.length - 1 ? 'sm:flex-1' : ''}`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold ${
                        st.done
                          ? 'bg-[#611192] text-white'
                          : 'bg-white text-[#6B686E] ring-1 ring-[#E2DDE5]'
                      }`}
                    >
                      {st.done ? (
                        <Check className="h-4 w-4" aria-hidden />
                      ) : (
                        i + 1
                      )}
                    </span>
                    <span
                      className={
                        st.done
                          ? 'font-semibold text-[#0B0112]'
                          : 'text-[#6B686E]'
                      }
                    >
                      {st.label}
                    </span>
                    {i < steps.length - 1 ? (
                      <span
                        className="mx-1 h-px w-8 bg-[#E2DDE5] sm:mx-0.5 sm:w-auto sm:min-w-3 sm:flex-1"
                        aria-hidden
                      />
                    ) : null}
                  </li>
                ))}
              </ol>
            </div>

            {isGuestCheckout ? (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-5 py-3.5 ring-1 ring-[#EEE8F1]">
                <p className="text-[14px] text-[#474648]">
                  Have an account? Sign in to use your saved addresses and track
                  orders.
                </p>
                <Link
                  href="/auth/login?callbackUrl=/checkout"
                  className="text-[14px] font-semibold text-[#611192] hover:underline"
                >
                  Sign in
                </Link>
              </div>
            ) : null}

            {/* phone: collapsible summary at the top */}
            <details className="group mt-5 hidden rounded-2xl bg-white ring-1 ring-[#EEE8F1] sm:block">
              <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-2 text-[14px] font-semibold text-[#611192]">
                  <ShoppingBag className="h-4.5 w-4.5" aria-hidden />
                  <span className="group-open:hidden">Show order summary</span>
                  <span className="hidden group-open:inline">
                    Hide order summary
                  </span>
                  <ChevronDown
                    className="h-4 w-4 transition group-open:rotate-180"
                    aria-hidden
                  />
                </span>
                <span className="text-[16px] font-semibold text-[#0B0112] tabular-nums">
                  {money(grandTotal)}
                </span>
              </summary>
              <div className="border-t border-[#F0EBF2] p-3">{summary}</div>
            </details>

            <div className="mt-6 grid grid-cols-[minmax(0,1fr)_440px] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_400px] md:grid-cols-1 md:gap-4">
              <div className="space-y-4">
                <Step
                  n={1}
                  title="Your items"
                  done={!isCartLoading && cartItems.length > 0}
                >
                  <CheckoutItems
                    items={cartItems}
                    loading={isCartLoading}
                    money={money}
                  />
                </Step>

                <Step
                  n={2}
                  title="Contact details"
                  done={contactDone}
                  hint={
                    isGuestCheckout
                      ? "We'll send your receipt and delivery updates here."
                      : undefined
                  }
                >
                  {isGuestCheckout ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-1">
                      <Field
                        label="Full name"
                        autoComplete="name"
                        value={guestName}
                        onChange={e => setGuestName(e.target.value)}
                      />
                      <Field
                        label="Email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        value={guestEmail}
                        onChange={e => setGuestEmail(e.target.value)}
                        error={
                          guestEmail && !emailOk
                            ? 'Check the email address.'
                            : ''
                        }
                      />
                    </div>
                  ) : (
                    <p className="flex items-center gap-2 text-[14px] text-[#474648]">
                      <UserRound
                        className="h-4.5 w-4.5 text-[#611192]"
                        aria-hidden
                      />
                      Signed in as{' '}
                      <span className="font-semibold text-[#0B0112]">
                        {session?.user?.email}
                      </span>
                    </p>
                  )}
                </Step>

                <Step n={3} title="Delivery address" done={addressDone}>
                  <ShippingAddress
                    setSelectedAddress={setSelectedAddress}
                    embedded
                  />
                </Step>

                <Step
                  n={4}
                  title="Delivery"
                  done={addressDone}
                  hint={
                    addressDone ? undefined : 'Add a delivery address first.'
                  }
                >
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-1">
                    <button
                      type="button"
                      onClick={() => {
                        setShippingSelection({
                          carrierCode: '',
                          serviceCode: '',
                        });
                        setShipmentCost(0);
                      }}
                      aria-pressed={!shippingSelection.carrierCode}
                      className={`rounded-2xl p-4 text-left ring-1 transition ${!shippingSelection.carrierCode ? 'bg-[#FBF7FD] ring-2 ring-[#611192]' : 'bg-white ring-[#E2DDE5] hover:ring-[#611192]'}`}
                    >
                      <span className="flex items-center gap-2 text-[14.5px] font-semibold text-[#0B0112]">
                        <Truck
                          className="h-4.5 w-4.5 text-[#611192]"
                          aria-hidden
                        />{' '}
                        Arranged by the seller
                      </span>
                      <span className="mt-1 block text-[13px] text-[#6B686E]">
                        The seller ships it and shares tracking. Nothing extra
                        to pay now.
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowShippingModal(true)}
                      disabled={!selectedAddress}
                      aria-pressed={Boolean(shippingSelection.carrierCode)}
                      className={`rounded-2xl p-4 text-left ring-1 transition disabled:cursor-not-allowed disabled:opacity-50 ${shippingSelection.carrierCode ? 'bg-[#FBF7FD] ring-2 ring-[#611192]' : 'bg-white ring-[#E2DDE5] hover:ring-[#611192]'}`}
                    >
                      <span className="flex items-center justify-between gap-2 text-[14.5px] font-semibold text-[#0B0112]">
                        <span className="flex items-center gap-2">
                          <PackageCheck
                            className="h-4.5 w-4.5 text-[#611192]"
                            aria-hidden
                          />{' '}
                          Choose a carrier
                        </span>
                        {shippingSelection.carrierCode ? (
                          <span className="tabular-nums">
                            {money(shipmentCost)}
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-1 block text-[13px] text-[#6B686E]">
                        {shippingSelection.carrierCode
                          ? 'Tap to change carrier or speed.'
                          : 'Pick a carrier and speed; the rate is added to your total.'}
                      </span>
                    </button>
                  </div>
                </Step>
              </div>

              <aside
                className="space-y-4"
                aria-label="Payment and order summary"
              >
                <section
                  className="ap-pay-panel overflow-hidden rounded-[28px] bg-white ring-1 ring-[#EEE8F1]"
                  aria-labelledby="step-5"
                >
                  <div className="ap-pay-panel__head flex items-center justify-between gap-3 px-6 py-4 sm:px-5">
                    <span className="flex items-center gap-3">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${
                          billingDone && cardComplete
                            ? 'bg-white text-[#611192]'
                            : 'bg-white/15 text-white'
                        }`}
                        aria-hidden
                      >
                        {billingDone && cardComplete ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          5
                        )}
                      </span>
                      <h2
                        id="step-5"
                        className="text-[18px] font-semibold text-white!"
                      >
                        Payment
                      </h2>
                    </span>
                    <span className="flex items-center gap-1.5 text-[12px] font-medium text-white/75">
                      <Lock className="h-3.5 w-3.5" aria-hidden /> Encrypted by
                      Stripe
                    </span>
                  </div>
                  <div className="p-6 sm:p-5">
                    <div className="ap-card-box rounded-2xl bg-[#FBF9FC] p-4 ring-1 ring-[#E2DDE5] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#611192]">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="flex items-center gap-2 text-[14px] font-semibold text-[#0B0112]">
                          <CreditCard
                            className="h-4.5 w-4.5 text-[#611192]"
                            aria-hidden
                          />{' '}
                          Card details
                        </span>
                        <span
                          className="flex items-center gap-1"
                          aria-label="Visa, Mastercard, American Express and Discover accepted"
                        >
                          {['VISA', 'MC', 'AMEX', 'DISC'].map(b => (
                            <span
                              key={b}
                              className="rounded-md bg-[#F4F1F6] px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-[#5C5560]"
                              aria-hidden
                            >
                              {b}
                            </span>
                          ))}
                        </span>
                      </div>
                      <CardElement
                        options={CARD_ELEMENT_OPTIONS}
                        onChange={e => {
                          setCardComplete(Boolean(e.complete));
                          setCardError(e.error?.message || '');
                        }}
                      />
                    </div>
                    {cardError ? (
                      <p
                        className="mt-2 text-[13px] text-[#B42318]"
                        role="alert"
                      >
                        {cardError}
                      </p>
                    ) : null}
                    <p className="mt-2 text-[12px] text-[#8A888C]">
                      Card number, expiry date and the 3–4 digit security code.
                      Your card details go straight to Stripe and are never
                      stored by Angelpage.
                    </p>
                    <div className="ap-checkout-billing mt-6 border-t border-[#F0EBF2] pt-5">
                      <p className="text-[14px] font-semibold text-[#0B0112]">
                        Billing details
                      </p>
                      {isGuestCheckout ? (
                        <GuestPaymentMethods
                          setSelectedPaymentMethod={setSelectedPaymentMethod}
                          selectedAddress={selectedAddress}
                          guestName={guestName}
                          embedded
                        />
                      ) : (
                        <PaymentMethodsArea
                          setSelectedPaymentMethod={setSelectedPaymentMethod}
                          selectedShippingAddress={selectedAddress}
                          embedded
                        />
                      )}
                    </div>
                  </div>
                </section>
                <div className="sm:hidden">{summary}</div>
              </aside>
            </div>
          </>
        )}
      </div>

      {/* phone: pay bar above the tab bar */}
      {!isCartEmpty ? (
        <div
          className="fixed inset-x-0 z-[60] hidden border-t border-[#ECE8EE] bg-white/95 px-4 pt-3 pb-3 backdrop-blur-md sm:block"
          style={{ bottom: 'calc(88px + env(safe-area-inset-bottom))' }}
        >
          {missing.length && !loading ? (
            <p className="mb-1.5 truncate text-center text-[12px] text-[#6B686E]">
              Add {missing.join(', ').replace(/, ([^,]*)$/, ' and $1')} to
              continue
            </p>
          ) : null}
          <PayButton className="h-13" />
        </div>
      ) : null}

      <ShippingCarriersModal
        isOpen={showShippingModal}
        onClose={() => setShowShippingModal(false)}
        token={token}
        selectedAddress={selectedAddress}
        cartItems={cartItems}
        apiBaseUrl={API_BASE_URL}
        initialCarrier={shippingSelection.carrierCode}
        initialService={shippingSelection.serviceCode}
        onSave={({ carrierCode, serviceCode, shipmentCost: cost }) => {
          setShippingSelection({ carrierCode, serviceCode });
          setShipmentCost(cost || 0);
        }}
      />
    </div>
  );
};

/** A numbered checkout step card. */
function Step({ n, title, done, hint, children }) {
  return (
    <section
      className="rounded-[24px] bg-white p-6 ring-1 ring-[#EEE8F1] sm:p-5"
      aria-labelledby={`step-${n}`}
    >
      <div className="mb-4 flex items-center gap-3">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${
            done ? 'bg-[#611192] text-white' : 'bg-[#F4F1F6] text-[#5C5560]'
          }`}
          aria-hidden
        >
          {done ? <Check className="h-4 w-4" /> : n}
        </span>
        <div className="min-w-0">
          <h2
            id={`step-${n}`}
            className="text-[18px] font-semibold text-[#0B0112]"
          >
            {title}
          </h2>
          {hint ? <p className="text-[13px] text-[#6B686E]">{hint}</p> : null}
        </div>
      </div>
      {children}
    </section>
  );
}

/** Labelled input used in the contact step. */
function Field({ label, error, ...props }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-[#2A2730]">
        {label}
      </span>
      <input
        {...props}
        className={`h-12 w-full rounded-xl border bg-white px-4 text-[15px] text-[#0B0112] outline-none transition focus:border-[#611192] focus:ring-2 focus:ring-[#611192]/15 ${error ? 'border-[#B42318]' : 'border-[#E2DDE5]'}`}
      />
      {error ? (
        <span className="mt-1 block text-[12.5px] text-[#B42318]">{error}</span>
      ) : null}
    </label>
  );
}

export default BasketPage;
