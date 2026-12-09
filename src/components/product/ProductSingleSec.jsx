'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { shopHref } from '@/lib/shopUrls';
import { useParams } from 'next/navigation';
import { Checkmark } from '@/icons';
import Image from '@/components/common/SafeImage';
import Link from 'next/link';
import RelatedCategoryProducts from './RelatedProductCategory';
import { ToastService } from '@/components/elements/notifications/ToastService';
import { useSelector, useDispatch } from 'react-redux';
import { addOrUpdateProduct, addGuestProduct } from '@/store/cartSlice';
import { openMiniCart } from '@/components/cart/openMiniCart';
import { hydrateAffiliateCart } from '@/store/affiliateCartSlice';
import { useSession } from 'next-auth/react';
import { useGetProductDetailsQuery } from '@/store/api/angelpageApi';

import PreLoader from '../common/pre-loader/PreLoader';
import FavoriteButton from '../elements/button/FavoriteButton';
import ShareProductButtons from './ShareProductButtons';
import ProductReviewsSection from './ProductReviewsSection';
import CompareAlternatives from './CompareAlternatives';
import PriceAlertButton from '@/components/alerts/PriceAlertButton';
import OriginBadge from '@/components/common/origin/OriginBadge';
import { productDeal, productOrigin } from '@/lib/productOrigin';
import ProductFulfillmentBadge from '@/components/product/ProductFulfillmentBadge';
import {
  calculateProfitSplit,
  getFulfillmentSpecLabel,
} from '@/lib/profitSplit';
import { formatProductLocation } from '@/lib/productLocation';
import { formatPrice } from '@/lib/price';
import { useLocale } from '@/i18n/LocaleProvider';
import MessageButton from '@/app/messaging/chat/startChat';
import {
  ArrowLeft,
  BadgeCheck,
  Expand,
  Ruler,
  Sparkles,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  HeartHandshake,
  Lock,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Truck,
} from 'lucide-react';
import { affiliatePartner, affiliateLinkProps } from '@/lib/affiliate';
import './product-detail.css';

const ProductSinglepage = ({
  productSlug: productSlugProp,
  initialProduct,
} = {}) => {
  const dispatch = useDispatch();
  const { locale } = useLocale();
  const { data: session } = useSession() || {};
  const userId = session?.user?.id;
  const token = session?.token;
  const cartItems = useSelector(state => state.cart.items);
  const affiliateCartItems = useSelector(state => state.affiliateCart.items);
  const [isAddedToCart, setIsAddedToCart] = useState(false);
  const params = useParams();

  const productSlug = productSlugProp || params?.slug;

  const {
    data: fetchedProduct,
    isLoading: loading,
    isError,
  } = useGetProductDetailsQuery(productSlug, {
    skip: !productSlug,
  });
  const product = fetchedProduct ?? initialProduct;
  const resolvedProductId = product?.id || product?._id;
  const error = isError ? 'Failed to load product details.' : null;

  useEffect(() => {
    dispatch(hydrateAffiliateCart());
  }, [dispatch]);

  useEffect(() => {
    if (!resolvedProductId) return;
    const productInCart = cartItems.some(item => {
      const id = item.productId?._id || item.productId;
      return String(id) === String(resolvedProductId);
    });
    const inAffiliateCart = affiliateCartItems.some(
      item => String(item.productId) === String(resolvedProductId)
    );
    setIsAddedToCart(productInCart || inAffiliateCart);
  }, [cartItems, affiliateCartItems, resolvedProductId]);

  // eBay / Amazon / partner items are bought on the partner site, not here
  const partner = affiliatePartner(product);
  const isAffiliateCheckout = Boolean(partner);
  const origin = productOrigin(product);
  const deal = productDeal(product);

  const [adding, setAdding] = useState(false);
  const handleAddToCart = async () => {
    if (adding || isAddedToCart) return;
    setAdding(true);
    try {
      if (!token) {
        dispatch(addGuestProduct({ product, quantity: 1 }));
      } else {
        // unwrap() so a refusal (sold, sample item, expired sign-in) shows as an error
        await dispatch(
          addOrUpdateProduct({ userId, productId: resolvedProductId, token })
        ).unwrap();
      }
      setIsAddedToCart(true);
      ToastService.success('Added to your basket');
      openMiniCart();
    } catch (error) {
      ToastService.error(
        typeof error === 'string' && error
          ? error
          : 'Couldn’t add this to your basket. Please try again.'
      );
    } finally {
      setAdding(false);
    }
  };

  if (loading && !product) {
    return <PreLoader />;
  }

  if (error && !product) {
    return <p className="text-red-600">{error}</p>;
  }

  if (!product) {
    return <p className="text-gray-500">Product not found.</p>;
  }

  // Safely extract location
  const location = formatProductLocation(product.seller, product.charity);
  const showLocation = location.length > 0;

  const isOwnListing =
    userId &&
    product &&
    [product.seller?.id, product.seller?._id, product.charity?.id]
      .filter(Boolean)
      .some(id => String(id) === String(userId));

  const priceNum = Number(product.price) || 0;
  const sellerSharePct = product.sellerSharePercent ?? 0;
  const split = calculateProfitSplit(priceNum, sellerSharePct);
  const fulfillmentType = product.fulfillmentType || 'uk_shipping';
  const sellAreas = product.sellAreas || [];
  const images = Array.isArray(product.images)
    ? product.images.filter(image => image?.url)
    : [];
  const categoryHref = product.category
    ? shopHref(String(product.category), product.subcategory)
    : '/product';
  const charityName =
    product.charity?.charityName ||
    product.selectedCharityName ||
    product.selectCharityName ||
    '';
  // the product's own currency (UK items in £, Canadian in CA$), else the shopper's
  const money = amount =>
    formatPrice(Number(amount) || 0, product.currency, locale);
  const specs = [
    ['Condition', product.condition],
    ['Brand', product.brand],
    ['Material', product.material],
    ['Colour', product.color],
    ['Size', product.size],
    ['Fulfillment', getFulfillmentSpecLabel(fulfillmentType, sellAreas)],
    ['Height', product.dimensions?.height],
    ['Width', product.dimensions?.width],
    ['Depth', product.dimensions?.depth],
  ].filter(([, value]) => {
    const text = String(value || '').trim();
    return (
      text &&
      text !== 'undefined' &&
      text !== 'null' &&
      !text.startsWith('Local:')
    );
  });

  const sellerId =
    product.seller?._id ||
    product.seller?.id ||
    product.charity?._id ||
    product.charity?.id;
  const isUserSeller = product.sellerType === 'USER';
  const sellerName = isUserSeller
    ? [product.seller?.firstName, product.seller?.lastName]
        .filter(Boolean)
        .join(' ') || 'Angelpage seller'
    : product.seller?.charityName ||
      charityName ||
      (partner ? 'Angelpage' : 'Charity shop');
  const sellerImage =
    (isUserSeller
      ? product.seller?.profileImage
      : product.seller?.profileImage || product.charity?.profileImage) ||
    '/images/icons/elisp-profile-default-img.svg';
  const gallery = images.length
    ? images
    : [
        {
          url: '/images/products/card-placeholder-image.webp',
          altText: product.name,
        },
      ];
  const reviews = product.reviewSummary || {};
  const deliveryLine =
    fulfillmentType === 'self_collect'
      ? `Collect from ${location || 'the seller'}`
      : fulfillmentType === 'personal_delivery'
        ? `Delivered by the seller${showLocation ? ` around ${location}` : ''}`
        : fulfillmentType === 'local_only'
          ? `Local delivery${sellAreas.length ? `: ${sellAreas.slice(0, 3).join(', ')}` : ''}`
          : 'Tracked shipping, usually 5–7 business days';

  const isSold =
    Boolean(product.isArchived) ||
    (typeof product.stockRemaining === 'number' && product.stockRemaining <= 0);

  // shares shown as a percentage of the price, so they add up to 100 with the fee
  const ofPrice = amount =>
    priceNum > 0 ? Math.round((Number(amount) / priceNum) * 100) : 0;

  // Sample items look like normal listings but can't be bought yet (checkout refuses them too)
  const buyButton = product.isDemo ? (
    <button
      type="button"
      disabled
      className="inline-flex h-13 w-full cursor-not-allowed items-center justify-center rounded-full bg-[#EFEAF2] text-[15px] font-semibold text-[#8A888C]"
    >
      Coming soon
    </button>
  ) : isSold ? (
    <div className="rounded-2xl bg-[#F6F3F7] px-4 py-3 text-center">
      <p className="text-[14px] font-semibold text-[#0B0112]">
        This item has sold
      </p>
      <p className="mt-0.5 text-[12px] text-[#6B686E]">
        Thank you for supporting charity. Similar finds are below.
      </p>
    </div>
  ) : isOwnListing ? (
    <div className="rounded-2xl bg-[#F6F3F7] px-4 py-3 text-center">
      <p className="text-[14px] font-medium text-[#0B0112]">
        This is your listing
      </p>
      <p className="mt-0.5 text-[12px] text-[#6B686E]">
        You can&apos;t buy your own item.
      </p>
    </div>
  ) : partner ? (
    <div>
      <a
        {...affiliateLinkProps(partner, resolvedProductId)}
        className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#611192] text-[15px] font-semibold text-white shadow-[0_10px_24px_rgba(97,17,146,0.28)] transition hover:bg-[#4C0D73]"
      >
        Buy on {partner.name}
        <ExternalLink className="h-4 w-4" aria-hidden />
      </a>
      <p className="mt-2 text-center text-[12px] text-[#6B686E] sm:hidden">
        Opens {partner.name} in a new tab. Angelpage may earn a commission, at
        no extra cost to you.{' '}
        <Link href="/affiliate-disclosure" className="underline">
          How this works
        </Link>
      </p>
    </div>
  ) : (
    <button
      type="button"
      onClick={handleAddToCart}
      disabled={isAddedToCart || adding}
      aria-busy={adding}
      className={`inline-flex h-13 w-full items-center justify-center gap-2 rounded-full text-[15px] font-semibold transition ${
        isAddedToCart
          ? 'bg-[#F2E8F8] text-[#611192]'
          : 'bg-[#611192] text-white shadow-[0_10px_24px_rgba(97,17,146,0.28)] hover:bg-[#4C0D73]'
      }`}
    >
      {isAddedToCart ? (
        <Checkmark />
      ) : (
        <ShoppingBag className="h-5 w-5" aria-hidden />
      )}
      {isAddedToCart ? 'Added to basket' : adding ? 'Adding…' : 'Add to basket'}
    </button>
  );

  const sellerHref = product.charity?.storefrontId
    ? `/charity/store/${product.charity.storefrontId}`
    : null;
  const description = product.additionalInfo || product.description || '';
  const quickFacts = [
    product.condition ? [Sparkles, 'Condition', product.condition] : null,
    product.size ? [Ruler, 'Size', product.size] : null,
    [
      Truck,
      fulfillmentType === 'self_collect' ? 'Pickup' : 'Delivery',
      fulfillmentType === 'uk_shipping'
        ? '5–7 days'
        : getFulfillmentSpecLabel(fulfillmentType, sellAreas) || 'Local',
    ],
    showLocation ? [MapPin, 'From', location] : null,
  ]
    .filter(Boolean)
    .slice(0, 4);
  const shareProduct = {
    productId: String(resolvedProductId || ''),
    slug: product.slug || productSlug,
    name: product.name,
    price: Number(product.price) || 0,
    charityProfit: Number(product.charityProfit) || 0,
    sellerSharePercent: product.sellerSharePercent ?? 0,
    charityName:
      product.charity?.charityName ||
      product.selectCharityName ||
      product.selectedCharityName,
    description,
    condition: product.condition,
    brand: product.brand,
    material: product.material,
    color: product.color,
    size: product.size,
    category: product.category,
    imageUrl: product.images?.[0]?.url,
  };

  return (
    <section className="product-singlepage-section bg-white pb-20 sm:pb-[190px]">
      {/* top bar (desktop/tablet) */}
      <div className="custom-container flex items-center justify-between gap-4 pt-6 pb-5 sm:hidden">
        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="flex min-w-0 items-center gap-1.5 text-[13px] text-[#8A888C]">
            <li className="flex shrink-0 items-center gap-1.5">
              <Link className="hover:text-[#611192]" href="/">
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            </li>
            <li className="flex shrink-0 items-center gap-1.5">
              <Link className="hover:text-[#611192]" href="/product">
                Shop
              </Link>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            </li>
            {product.category ? (
              <li className="flex shrink-0 items-center gap-1.5">
                <Link
                  className="capitalize hover:text-[#611192]"
                  href={categoryHref}
                >
                  {product.subcategory || product.category}
                </Link>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden />
              </li>
            ) : null}
            <li className="truncate text-[#0B0112]" aria-current="page">
              {product.name}
            </li>
          </ol>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <ShareProductButtons product={shareProduct} />
        </div>
      </div>

      <div className="custom-container sm:px-0!">
        <div className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] items-start gap-x-14 gap-y-12 laptop-m:gap-x-10 md:grid-cols-1 md:gap-8 sm:gap-0">
          <ProductGallery
            images={gallery}
            name={product.name}
            resolvedProductId={resolvedProductId}
            onBack={() =>
              window.history.length > 1
                ? window.history.back()
                : (window.location.href = categoryHref)
            }
          />

          {/* buy column */}
          <div className="sticky top-6 row-span-2 md:static md:row-span-1 sm:relative sm:z-10 sm:-mt-7 sm:rounded-t-[28px] sm:bg-white sm:px-5 sm:pt-6">
            <div className="ap-buybox">
              {/* eyebrow + title */}
              <div className="mb-3">
                <OriginBadge origin={origin} size="md" />
              </div>
              <div className="flex items-center gap-2 text-[12px] font-semibold tracking-[0.14em] text-[#8A888C] uppercase">
                {product.brand ? (
                  <span className="text-[#611192]">{product.brand}</span>
                ) : null}
                {product.brand && product.category ? (
                  <span aria-hidden>·</span>
                ) : null}
                {product.category ? (
                  <Link href={categoryHref} className="hover:text-[#611192]">
                    {product.subcategory || product.category}
                  </Link>
                ) : null}
              </div>
              <h1 className="ap-display mt-2 text-[34px] leading-[1.15] laptop-m:text-[30px] sm:text-[27px]">
                {product.name}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                <p
                  className={`text-[32px] leading-none font-semibold tracking-tight sm:text-[28px] ${deal ? 'text-[#C8102E]' : 'text-[#0B0112]'}`}
                >
                  {money(priceNum)}
                </p>
                {deal ? (
                  <span className="flex items-center gap-2">
                    <s className="text-[17px] text-[#8A888C]">
                      {money(deal.wasPrice)}
                    </s>
                    <span className="rounded-full bg-[#C8102E] px-2.5 py-1 text-[12px] font-bold text-white">
                      −{deal.percentOff}%
                    </span>
                  </span>
                ) : null}
                {reviews.reviewCount > 0 ? (
                  <a
                    href="#reviews"
                    className="inline-flex items-center gap-1.5 text-[14px] text-[#474648] hover:text-[#611192]"
                  >
                    <Star
                      className="h-4 w-4 fill-[#F5A524] text-[#F5A524]"
                      aria-hidden
                    />
                    <span className="font-semibold text-[#0B0112]">
                      {reviews.averageRating}
                    </span>
                    <span className="underline decoration-[#D8D1DD] underline-offset-4">
                      {reviews.reviewCount} reviews
                    </span>
                  </a>
                ) : null}
              </div>

              {/* quick facts */}
              {quickFacts.length ? (
                <dl className="mt-5 flex flex-wrap gap-2">
                  {quickFacts.map(([Icon, label, value]) => (
                    <div
                      key={label}
                      className="ap-fact"
                      title={`${label}: ${value}`}
                    >
                      <Icon
                        className="h-4 w-4 shrink-0 text-[#611192]"
                        aria-hidden
                      />
                      <dt className="text-[#8A888C]">{label}</dt>
                      <dd className="truncate font-semibold text-[#0B0112] first-letter:uppercase">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}

              {/* sold on Angelpage: who by (charity storefront, seller or the Angelpage team) */}
              {!partner ? (
                <div className="mt-5 flex items-center gap-3 rounded-[22px] bg-[#FAF7FC] p-4 ring-1 ring-[#EFE6F5]">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#611192] text-white">
                    {origin.type === 'charity' ? (
                      <HeartHandshake className="h-5 w-5" aria-hidden />
                    ) : (
                      <Store className="h-5 w-5" aria-hidden />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-semibold text-[#0B0112]">
                      {origin.type === 'charity'
                        ? `Sold by ${origin.label}, a charity shop on Angelpage`
                        : origin.type === 'seller'
                          ? `Sold on Angelpage by ${origin.label}`
                          : 'Sold by Angelpage'}
                    </p>
                    <p className="mt-0.5 text-[13px] text-[#5D5866]">
                      Secure Angelpage checkout. Your payment is held until the
                      order arrives.
                    </p>
                  </div>
                  {origin.type === 'charity' && origin.storefrontId ? (
                    <Link
                      href={`/charity/store/${origin.storefrontId}`}
                      className="inline-flex h-9 shrink-0 items-center rounded-full bg-white px-3.5 text-[12.5px] font-semibold text-[#611192] ring-1 ring-[#E2DDE5] hover:ring-[#611192]"
                    >
                      Visit shop
                    </Link>
                  ) : null}
                </div>
              ) : null}

              {/* partner items: where it's sold (no charity claim on partner sales) */}
              {partner ? (
                <div className="mt-5 flex items-center gap-3 rounded-[22px] bg-[#F6F4F7] p-4 ring-1 ring-[#ECE8EE]">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0B0112] text-white">
                    <Store className="h-5 w-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-[#0B0112]">
                      Sold and shipped by {partner.name}
                    </p>
                    <p className="mt-0.5 text-[13px] text-[#5D5866]">
                      You pay on {partner.name}; their delivery and returns
                      apply. The price and stock there are final. Angelpage may
                      earn a commission, at no extra cost to you.{' '}
                      <Link href="/affiliate-disclosure" className="underline">
                        How this works
                      </Link>
                    </p>
                  </div>
                </div>
              ) : null}

              {/* impact (items sold on Angelpage) */}
              {!partner && split.charityProfit > 0 ? (
                <div className="ap-impact mt-5 overflow-hidden rounded-[22px] p-5 text-white">
                  <div className="flex items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                      <HeartHandshake className="h-5 w-5" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[22px] leading-tight font-semibold text-white!">
                        {money(split.charityProfit)}{' '}
                        <span className="text-[15px] font-normal text-white/80">
                          goes to charity
                        </span>
                      </p>
                      <p className="mt-0.5 truncate text-[13px] text-white/75">
                        {charityName
                          ? `Supporting ${charityName}`
                          : 'Supporting a verified charity'}
                      </p>
                    </div>
                  </div>
                  <div
                    className="mt-4 flex h-2 overflow-hidden rounded-full bg-white/15"
                    aria-hidden
                  >
                    <span className="flex-1 bg-white" />
                    {split.sellerProfit > 0 ? (
                      <span
                        className="ml-[2px] bg-[#6FE0C3]"
                        style={{ width: `${split.sellerSharePercent}%` }}
                      />
                    ) : null}
                    <span
                      className="ml-[2px] bg-[#F7C77E]"
                      style={{ width: `${split.platformFeePercent}%` }}
                    />
                  </div>
                  <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-white/80">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="h-2 w-2 rounded-full bg-white"
                        aria-hidden
                      />
                      <dt>Charity {ofPrice(split.charityProfit)}%</dt>
                    </div>
                    {split.sellerProfit > 0 ? (
                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full bg-[#6FE0C3]"
                          aria-hidden
                        />
                        <dt>
                          Seller {ofPrice(split.sellerProfit)}% ·{' '}
                          {money(split.sellerProfit)}
                        </dt>
                      </div>
                    ) : null}
                    <div className="flex items-center gap-1.5">
                      <span
                        className="h-2 w-2 rounded-full bg-[#F7C77E]"
                        aria-hidden
                      />
                      <dt>
                        Platform {split.platformFeePercent}% ·{' '}
                        {money(split.platformFee)}
                      </dt>
                    </div>
                  </dl>
                </div>
              ) : null}

              {/* actions */}
              <div className="mt-5 flex items-stretch gap-3 sm:hidden">
                <div className="flex-1">{buyButton}</div>
                <span
                  className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full ring-1 ring-[#E2DDE5]"
                  title="Save"
                >
                  <FavoriteButton
                    itemId={String(resolvedProductId)}
                    type="Product"
                  />
                </span>
              </div>

              {/* price-drop / back-in-stock alert */}
              {resolvedProductId && !isOwnListing ? (
                <PriceAlertButton
                  productId={String(resolvedProductId)}
                  price={priceNum}
                  productSlug={product.slug}
                  currency={product.currency}
                  className="mt-4"
                />
              ) : null}

              {/* trust */}
              <ul className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#5C5560]">
                {(partner
                  ? [
                      [ShieldCheck, `Sold by ${partner.name}`],
                      [Lock, `${partner.name} buyer protection`],
                      [BadgeCheck, 'Store price, no markup'],
                    ]
                  : [
                      [ShieldCheck, 'Secure checkout'],
                      [Lock, 'Payment held until delivery'],
                      [BadgeCheck, 'Verified charity'],
                    ]
                ).map(([Icon, label]) => (
                  <li key={label} className="flex items-center gap-1.5">
                    <Icon className="h-4 w-4 text-[#00977A]" aria-hidden />
                    {label}
                  </li>
                ))}
              </ul>
            </div>

            {/* seller */}
            <div className="mt-6 flex items-center gap-3 rounded-[22px] bg-[#F8F5FA] p-4">
              <Image
                src={sellerImage}
                alt=""
                width={48}
                height={48}
                className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-white"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[12px] text-[#8A888C]">
                  {isUserSeller || partner ? 'Listed by' : 'Sold by'}
                </p>
                <p className="truncate text-[15px] font-semibold text-[#0B0112]">
                  {sellerName}
                </p>
                {showLocation ? (
                  <p className="truncate text-[12px] text-[#6B686E]">
                    {location}
                  </p>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {!!session?.token && !isOwnListing && sellerId ? (
                  <MessageButton
                    sellerId={sellerId}
                    sellerType={product.sellerType || 'USER'}
                    productId={product.id || product._id}
                    productName={product.name}
                  />
                ) : null}
                {sellerHref ? (
                  <Link
                    href={sellerHref}
                    className="flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-semibold text-[#611192] ring-1 ring-[#E2DDE5] transition hover:ring-[#611192]"
                  >
                    <Store className="h-4 w-4" aria-hidden /> Shop
                  </Link>
                ) : null}
              </div>
            </div>
          </div>

          {/* item info: under the photos on desktop, after the buy panel on phones */}
          <div className="col-start-1 mt-2 space-y-10 md:col-start-auto md:mt-0 sm:mt-10 sm:space-y-9 sm:px-5">
            {description ? (
              <section aria-labelledby="pdp-about">
                <h2 id="pdp-about" className="ap-pdp-h">
                  About this item
                </h2>
                <p className="mt-4 max-w-[68ch] text-[15.5px] leading-[1.75] whitespace-pre-line text-[#3D3845]">
                  {description}
                </p>
              </section>
            ) : null}

            {specs.length ? (
              <section aria-labelledby="pdp-details">
                <h2 id="pdp-details" className="ap-pdp-h">
                  Item details
                </h2>
                <dl className="mt-4 grid grid-cols-3 gap-3 laptop-m:grid-cols-2 sm:grid-cols-2 sm:gap-2">
                  {specs.map(([label, value]) => (
                    <div key={label} className="ap-spec">
                      <dt className="text-[12px] font-medium tracking-[0.06em] text-[#8A888C] uppercase">
                        {label}
                      </dt>
                      <dd className="mt-1 text-[15px] leading-snug font-semibold break-words text-[#0B0112] first-letter:uppercase">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ) : null}

            <section aria-labelledby="pdp-delivery">
              <h2 id="pdp-delivery" className="ap-pdp-h">
                {partner ? 'Delivery' : 'Delivery and protection'}
              </h2>
              <ul className="mt-4 grid grid-cols-1 gap-3 sm:gap-2">
                <li className="ap-perk">
                  <span className="ap-perk__icon">
                    <Truck className="h-5 w-5" aria-hidden />
                  </span>
                  <span>
                    <span className="block text-[14px] font-semibold text-[#0B0112]">
                      {fulfillmentType === 'self_collect'
                        ? 'Collection'
                        : 'Delivery'}
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-[#5D5866]">
                      {deliveryLine}
                    </span>
                  </span>
                </li>
                {partner ? (
                  <li className="ap-perk">
                    <span className="ap-perk__icon">
                      <ExternalLink className="h-5 w-5" aria-hidden />
                    </span>
                    <span>
                      <span className="block text-[14px] font-semibold text-[#0B0112]">
                        Sold by {partner.name}
                      </span>
                      <span className="mt-0.5 block text-[13px] leading-snug text-[#5D5866]">
                        Bought and delivered through {partner.name}. Their
                        returns policy applies.
                      </span>
                    </span>
                  </li>
                ) : (
                  <li className="ap-perk">
                    <span className="ap-perk__icon">
                      <Lock className="h-5 w-5" aria-hidden />
                    </span>
                    <span>
                      <span className="block text-[14px] font-semibold text-[#0B0112]">
                        Buyer protection
                      </span>
                      <span className="mt-0.5 block text-[13px] leading-snug text-[#5D5866]">
                        Your payment is held until the item arrives as
                        described.
                      </span>
                    </span>
                  </li>
                )}
                <li className="ap-perk">
                  <span className="ap-perk__icon">
                    {showLocation ? (
                      <MapPin className="h-5 w-5" aria-hidden />
                    ) : (
                      <HeartHandshake className="h-5 w-5" aria-hidden />
                    )}
                  </span>
                  <span>
                    <span className="block text-[14px] font-semibold text-[#0B0112]">
                      {showLocation
                        ? 'Ships from'
                        : partner
                          ? 'Same price'
                          : 'Good, delivered'}
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-[#5D5866]">
                      {showLocation
                        ? location
                        : partner
                          ? `Same price as going to ${partner.name} directly. Clicking through costs you nothing extra.`
                          : `${money(split.charityProfit)} of this sale goes to charity.`}
                    </span>
                  </span>
                </li>
              </ul>
            </section>
          </div>
        </div>
      </div>

      <CompareAlternatives product={{ ...product, id: resolvedProductId }} />

      <div className="mt-16 sm:mt-8">
        <RelatedCategoryProducts
          category={product.category}
          currentProductId={resolvedProductId}
        />
        <div id="reviews" className="custom-container scroll-mt-6 pb-4">
          <div className="rounded-[28px] bg-[#F8F5FA] p-8 sm:p-5">
            <ProductReviewsSection
              productId={String(resolvedProductId || '')}
              initialSummary={product.reviewSummary}
            />
          </div>
        </div>
      </div>

      {/* phone buy bar (above the bottom tab bar) */}
      <div
        className="fixed inset-x-0 z-[60] hidden items-center gap-3 border-t border-[#ECE8EE] bg-white/95 px-4 py-3 backdrop-blur-md sm:flex"
        style={{ bottom: 'calc(88px + env(safe-area-inset-bottom))' }}
      >
        <div className="min-w-0 shrink-0">
          <p className="text-[19px] leading-none font-semibold text-[#0B0112]">
            {money(priceNum)}
          </p>
          {partner ? (
            <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-[#5D5866]">
              <Store className="h-3 w-3" aria-hidden /> Sold by {partner.name}
            </p>
          ) : split.charityProfit > 0 ? (
            <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-[#611192]">
              <HeartHandshake className="h-3 w-3" aria-hidden />{' '}
              {money(split.charityProfit)} to charity
            </p>
          ) : null}
        </div>
        <div className="min-w-0 flex-1">{buyButton}</div>
      </div>
    </section>
  );
};

/** Full-screen photo viewer: arrows, swipe, keyboard, thumbnails. */
function Lightbox({ images, start, name, onClose }) {
  const [i, setI] = useState(start);
  const touch = useRef(null);
  const count = images.length;
  const go = n => setI((n + count) % count);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const key = e => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') setI(v => (v - 1 + count) % count);
      if (e.key === 'ArrowRight') setI(v => (v + 1) % count);
    };
    document.addEventListener('keydown', key);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', key);
    };
  }, [count, onClose]);
  return createPortal(
    <div
      className="ap-fade-in fixed inset-0 z-[10060] flex flex-col bg-[#0B0112]"
      role="dialog"
      aria-modal="true"
      aria-label={`${name} photos`}
    >
      <div className="flex items-center justify-between px-5 py-4 text-white">
        <span className="text-[14px] text-white/80">
          {i + 1} / {count}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photos"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>
      <div
        className="relative min-h-0 flex-1"
        onTouchStart={e => (touch.current = e.touches[0].clientX)}
        onTouchEnd={e => {
          if (touch.current == null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
          touch.current = null;
        }}
      >
        <Image
          src={images[i].url}
          alt={images[i].altText || name}
          fill
          sizes="100vw"
          className="object-contain"
        />
        {count > 1 ? (
          <>
            <button
              type="button"
              onClick={() => go(i - 1)}
              aria-label="Previous photo"
              className="absolute top-1/2 left-5 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/25 sm:hidden"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => go(i + 1)}
              aria-label="Next photo"
              className="absolute top-1/2 right-5 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/25 sm:hidden"
            >
              <ChevronRight className="h-6 w-6" aria-hidden />
            </button>
          </>
        ) : null}
      </div>
      {count > 1 ? (
        <div className="ap-no-scrollbar flex justify-center gap-2 overflow-x-auto px-5 py-4 pb-[calc(16px+env(safe-area-inset-bottom))]">
          {images.map((img, n) => (
            <button
              key={`${img.url}-lb${n}`}
              type="button"
              onClick={() => setI(n)}
              aria-label={`Photo ${n + 1}`}
              aria-current={n === i}
              className={`relative h-16 w-14 shrink-0 overflow-hidden rounded-xl transition ${n === i ? 'ring-2 ring-white' : 'opacity-50 hover:opacity-90'}`}
            >
              <Image
                src={img.url}
                alt=""
                fill
                sizes="56px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>,
    document.body
  );
}

/**
 * Desktop: an editorial photo stack (hero + two-up grid) that opens full
 * screen. Phones: a full-bleed swipe gallery with back/save buttons and dots.
 */
function ProductGallery({ images, name, resolvedProductId, onBack }) {
  const [index, setIndex] = useState(0);
  const [viewer, setViewer] = useState(null);
  const count = images.length;
  const onRailScroll = e => {
    const el = e.currentTarget;
    const n = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
    if (n !== index) setIndex(n);
  };

  return (
    <div>
      {/* desktop / tablet: thumbnails + one large photo */}
      <div
        className={`grid gap-4 sm:hidden ${count > 1 ? 'grid-cols-[76px_minmax(0,1fr)]' : 'grid-cols-1'}`}
      >
        {count > 1 ? (
          <div
            className="ap-no-scrollbar flex max-h-[680px] flex-col gap-3 overflow-y-auto"
            role="tablist"
            aria-label="Photos"
          >
            {images.map((img, n) => (
              <button
                key={`${img.url}-t${n}`}
                type="button"
                role="tab"
                aria-selected={n === index}
                aria-label={`Photo ${n + 1} of ${count}`}
                onClick={() => setIndex(n)}
                className={`relative aspect-[4/5] w-full shrink-0 overflow-hidden rounded-2xl bg-[#F6EEFA] transition ${n === index ? 'ring-2 ring-[#611192] ring-offset-2' : 'opacity-70 hover:opacity-100'}`}
              >
                <Image
                  src={img.url}
                  alt=""
                  fill
                  sizes="76px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        ) : null}
        <div className="group relative aspect-[4/5] overflow-hidden rounded-[28px] bg-[#F6EEFA]">
          <button
            type="button"
            onClick={() => setViewer(index)}
            aria-label={`Open photo ${index + 1} full screen`}
            className="absolute inset-0 cursor-zoom-in"
          >
            <Image
              key={images[index]?.url}
              src={images[index]?.url}
              alt={images[index]?.altText || name}
              fill
              priority
              sizes="(max-width: 991px) 100vw, 50vw"
              className="ap-fade-in object-cover"
            />
          </button>
          {count > 1 ? (
            <>
              <button
                type="button"
                onClick={() => setIndex((index - 1 + count) % count)}
                aria-label="Previous photo"
                className="absolute top-1/2 left-4 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0B0112] opacity-0 shadow-[0_6px_18px_rgba(11,1,18,0.15)] backdrop-blur transition group-hover:opacity-100 focus-visible:opacity-100"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => setIndex((index + 1) % count)}
                aria-label="Next photo"
                className="absolute top-1/2 right-4 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0B0112] opacity-0 shadow-[0_6px_18px_rgba(11,1,18,0.15)] backdrop-blur transition group-hover:opacity-100 focus-visible:opacity-100"
              >
                <ChevronRight className="h-5 w-5" aria-hidden />
              </button>
            </>
          ) : null}
          <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-between">
            {count > 1 ? (
              <span className="rounded-full bg-[#0B0112]/70 px-3 py-1 text-[12px] font-semibold text-white backdrop-blur">
                {index + 1} / {count}
              </span>
            ) : (
              <span />
            )}
            <span className="flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[12px] font-semibold text-[#0B0112] shadow backdrop-blur">
              <Expand className="h-3.5 w-3.5" aria-hidden /> Full screen
            </span>
          </div>
        </div>
      </div>

      {/* phone: swipe rail */}
      <div className="relative hidden sm:block">
        <div
          onScroll={onRailScroll}
          className="ap-no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
        >
          {images.map((img, n) => (
            <button
              key={`${img.url}-m${n}`}
              type="button"
              onClick={() => setViewer(n)}
              aria-label={`Open photo ${n + 1} of ${count}`}
              className="relative aspect-[4/5] w-full shrink-0 snap-center bg-[#F6EEFA]"
            >
              <Image
                src={img.url}
                alt={img.altText || name}
                fill
                priority={n === 0}
                sizes="100vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-[#0B0112] shadow-[0_4px_16px_rgba(11,1,18,0.15)]"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden />
          </button>
          <span className="pointer-events-auto rounded-full bg-white/95 shadow-[0_4px_16px_rgba(11,1,18,0.15)]">
            <FavoriteButton itemId={String(resolvedProductId)} type="Product" />
          </span>
        </div>
        {count > 1 ? (
          <div
            className="absolute inset-x-0 bottom-11 flex items-center justify-center gap-1.5"
            aria-hidden
          >
            {images.map((img, n) => (
              <span
                key={`${img.url}-d${n}`}
                className={`h-1.5 rounded-full transition-all ${n === index ? 'w-5 bg-white' : 'w-1.5 bg-white/60'}`}
              />
            ))}
          </div>
        ) : null}
      </div>

      {viewer !== null ? (
        <Lightbox
          images={images}
          start={viewer}
          name={name}
          onClose={() => setViewer(null)}
        />
      ) : null}
    </div>
  );
}

export default ProductSinglepage;
