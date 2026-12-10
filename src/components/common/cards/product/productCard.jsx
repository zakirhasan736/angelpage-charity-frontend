'use client';

import React, { useState, useEffect } from 'react';
import Image from '@/components/common/SafeImage';
import Link from 'next/link';
import {
  Check,
  HeartHandshake,
  ShoppingBag,
  ArrowUpRight,
  Store,
} from 'lucide-react';
import FavoriteButton from '@/components/elements/button/FavoriteButton';
import { ToastService } from '@/components/elements/notifications/ToastService';
import { useSelector, useDispatch } from 'react-redux';
import { useSession } from 'next-auth/react';
import { addOrUpdateProduct, addGuestProduct } from '@/store/cartSlice';
import { openMiniCart } from '@/components/cart/openMiniCart';
import { useLazyGetProductDetailsQuery } from '@/store/api/angelpageApi';
import { calculateProfitSplit } from '@/lib/profitSplit';
import { useLocale } from '@/i18n/LocaleProvider';
import './product-card.css';
import { affiliatePartner, affiliateLinkProps } from '@/lib/affiliate';
import { productDeal, productOrigin } from '@/lib/productOrigin';
import OriginBadge from '@/components/common/origin/OriginBadge';

import { formatPrice } from '@/lib/price';

const fulfillmentKey = type => {
  if (type === 'personal_delivery') return 'card.personal';
  if (type === 'self_collect') return 'card.collect';
  if (type === 'local_only') return 'card.limited';
  return 'card.ships';
};

const ProductCard = ({
  id,
  slug,
  charityImageSrc = '/images/icons/elisp-profile-default-img.svg',
  charityImageAlt = 'Charity',
  images = [],
  brand = '',
  name = '',
  size = '',
  condition = '',
  price = '',
  location = '',
  charityProfit,
  sellerSharePercent = 0,
  fulfillmentType = 'uk_shipping',
  sellAreas = [],
  checkoutMode,
  affiliateUrl,
  affiliateStoreName,
  ebayAffiliateUrl,
  ebayItemId,
  origin: originProp,
  deal: dealProp,
  compareAtPrice,
  previousPrice,
  priceDroppedAt,
  seller,
  charity,
  currency,
  isDemo = false,
}) => {
  const dispatch = useDispatch();
  const { t, locale } = useLocale();
  const detailSlug = slug || id;
  // eBay / Amazon / partner items: every click goes straight to the partner site
  const partner = affiliatePartner({
    checkoutMode,
    affiliateUrl,
    affiliateStoreName,
    ebayAffiliateUrl,
    ebayItemId,
  });
  // who sells it (Amazon, eBay, a store, a charity shop, a seller, Angelpage) and any deal
  const origin = productOrigin({
    origin: originProp,
    checkoutMode,
    affiliateUrl,
    affiliateStoreName,
    ebayAffiliateUrl,
    ebayItemId,
    seller,
    charity,
  });
  const formatMoney = (amount, lang) => formatPrice(amount, currency, lang);
  const deal = productDeal({
    deal: dealProp,
    price,
    compareAtPrice,
    previousPrice,
    priceDroppedAt,
  });
  const linkProps = partner
    ? affiliateLinkProps(partner, id)
    : { href: `/product/${detailSlug}` };
  const { data: session } = useSession() || {};
  const userId = session?.user?.id;
  const token = session?.token;
  const cartItems = useSelector(state => state.cart.items);
  const [fetchProductDetails] = useLazyGetProductDetailsQuery();
  const [isAddedToCart, setIsAddedToCart] = useState(false);
  const [adding, setAdding] = useState(false);

  const displayLocation = (location || '').trim();
  const showLocation =
    displayLocation.length > 0 &&
    !/^n\/a$/i.test(displayLocation) &&
    !/not available/i.test(displayLocation);

  useEffect(() => {
    const productInCart = cartItems.some(item => {
      const pid = item.productId?._id || item.productId;
      return String(pid) === String(id);
    });
    setIsAddedToCart(productInCart);
  }, [cartItems, id]);

  const handleAddToCart = async event => {
    // the card is a link: adding shouldn't open the product
    event?.preventDefault?.();
    event?.stopPropagation?.();
    if (adding || isAddedToCart) return;
    setAdding(true);
    try {
      if (!token) {
        const product = await fetchProductDetails(detailSlug).unwrap();
        dispatch(addGuestProduct({ product, quantity: 1 }));
      } else {
        // unwrap() so a refusal (sold, sample item, expired sign-in) shows as
        // an error instead of a false "Added"
        await dispatch(
          addOrUpdateProduct({ userId, productId: id, token })
        ).unwrap();
      }
      setIsAddedToCart(true);
      ToastService.success(t('card.addedToast'));
      openMiniCart();
    } catch (error) {
      ToastService.error(
        typeof error === 'string' && error ? error : t('card.failedToast')
      );
    } finally {
      setAdding(false);
    }
  };

  const validatedImageSrc =
    images[0]?.url &&
    (images[0].url.startsWith('/') || images[0].url.startsWith('http'))
      ? images[0].url
      : '/images/products/card-placeholder-image.webp';

  const charitySrc =
    charityImageSrc &&
    (charityImageSrc.startsWith('/') || charityImageSrc.startsWith('http'))
      ? charityImageSrc
      : '/images/icons/elisp-profile-default-img.svg';

  const priceNum = parseFloat(String(price).replace(/[^\d.]/g, '')) || 0;
  const split =
    charityProfit != null
      ? {
          charityProfit: Number(charityProfit),
          sellerSharePercent,
        }
      : calculateProfitSplit(priceNum, sellerSharePercent);
  const charityAmount =
    charityProfit != null ? Number(charityProfit) : split.charityProfit;

  const areaLabel =
    fulfillmentType === 'local_only' && sellAreas?.length
      ? t('card.local', { areas: sellAreas.slice(0, 2).join(', ') })
      : t(fulfillmentKey(fulfillmentType));

  const hasCharityLogo =
    charitySrc && !charitySrc.includes('elisp-profile-default');
  const linkLabel = partner
    ? `${name || 'Product'} on ${partner.name} (opens in a new tab)`
    : name || 'View product';

  return (
    <article className="ap-pcard group relative flex h-full w-full flex-col">
      <div className="ap-pcard__media relative aspect-[4/5] overflow-hidden rounded-[22px] bg-[#F3EEF6]">
        <Link
          {...linkProps}
          className="absolute inset-0"
          aria-label={linkLabel}
        >
          <Image
            src={validatedImageSrc}
            alt={images[0]?.altText || name || 'Product'}
            fill
            sizes="(max-width: 768px) 50vw, 300px"
            className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
          />
          {images[1]?.url ? (
            <Image
              src={images[1].url}
              alt=""
              fill
              sizes="(max-width: 768px) 50vw, 300px"
              className="ap-pcard__alt object-cover"
            />
          ) : null}
        </Link>

        <div className="absolute top-2.5 right-2.5 rounded-full bg-white/90 shadow-[0_4px_14px_rgba(11,1,18,0.12)] backdrop-blur">
          <FavoriteButton itemId={id} type="Product" />
        </div>

        <div className="pointer-events-none absolute top-2.5 left-2.5 flex max-w-[calc(100%-60px)] flex-wrap gap-1.5">
          <OriginBadge
            origin={origin}
            className="shadow-[0_2px_8px_rgba(11,1,18,0.10)]"
          />
          {deal ? (
            <span className="ap-pcard__tag bg-[#C8102E] text-white">
              −{deal.percentOff}%
            </span>
          ) : null}
          {!partner && fulfillmentType && fulfillmentType !== 'uk_shipping' ? (
            <span className="ap-pcard__tag bg-[#611192]/90 text-white">
              {areaLabel}
            </span>
          ) : null}
        </div>

        {/* desktop: quick add slides up on hover */}
        {!partner && !isDemo ? (
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isAddedToCart || adding}
            className="ap-pcard__quick md:hidden"
          >
            {isAddedToCart ? (
              <Check className="h-4 w-4" aria-hidden />
            ) : (
              <ShoppingBag className="h-4 w-4" aria-hidden />
            )}
            {isAddedToCart
              ? t('card.added')
              : adding
                ? 'Adding…'
                : t('card.add')}
          </button>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-0.5 pt-3.5">
        <div className="flex items-center justify-between gap-3 text-[11px] font-semibold tracking-[0.12em] text-[#8A888C] uppercase">
          <span className="truncate">
            {brand && brand !== 'Unknown Brand' ? brand : '\u00A0'}
          </span>
          {size || condition ? (
            <span className="shrink-0 truncate tracking-normal normal-case">
              {[condition, size ? `Size ${size}` : '']
                .filter(Boolean)
                .join(' · ')}
            </span>
          ) : null}
        </div>
        <Link {...linkProps} className="mt-1">
          <h3 className="line-clamp-2 text-[15px] leading-[1.4] font-medium text-[#0B0112] transition group-hover:text-[#611192]">
            {name}
          </h3>
        </Link>

        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between gap-2">
            <p className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 leading-none">
              <span
                className={`text-[19px] font-bold tracking-[-0.01em] ${deal ? 'text-[#C8102E]' : 'text-[#0B0112]'}`}
              >
                {priceNum > 0 ? formatMoney(priceNum, locale) : '—'}
              </span>
              {deal ? (
                <s className="text-[12.5px] font-medium text-[#8A888C]">
                  {formatMoney(deal.wasPrice, locale)}
                </s>
              ) : null}
            </p>
            {partner ? (
              <a
                {...linkProps}
                className="relative z-10 inline-flex h-9 items-center gap-1 rounded-full bg-[#611192] px-3.5 text-[12.5px] font-semibold whitespace-nowrap text-white transition hover:bg-[#4C0D73]"
              >
                {isDemo ? `Find on ${partner.name}` : `Buy on ${partner.name}`}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </a>
            ) : isDemo ? (
              // Sample items look like normal listings but can't be bought yet
              <button
                type="button"
                disabled
                className="inline-flex h-9 cursor-not-allowed items-center rounded-full bg-[#F4F1F6] px-3.5 text-[12.5px] font-semibold text-[#8A888C]"
              >
                Coming soon
              </button>
            ) : (
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isAddedToCart || adding}
                aria-label={
                  isAddedToCart ? t('card.added') : `${t('card.add')}: ${name}`
                }
                className={`ap-pcard__add hidden md:inline-flex ${isAddedToCart ? 'is-added' : ''}`}
              >
                {isAddedToCart ? (
                  <Check className="h-4 w-4" aria-hidden />
                ) : (
                  <ShoppingBag className="h-4 w-4" aria-hidden />
                )}
              </button>
            )}
          </div>
          {split.sellerSharePercent > 0 ? (
            <p className="mt-1 text-[11px] text-[#8A888C]">
              {t('card.sellerKeeps', { percent: split.sellerSharePercent })}
            </p>
          ) : showLocation ? (
            <p className="mt-1 line-clamp-1 text-[11px] text-[#8A888C]">
              {displayLocation}
            </p>
          ) : null}

          {partner ? (
            // partner listings: say where it's bought; no charity claim, since
            // stores like Amazon don't allow tying purchases to donations
            <div className="ap-pcard__store mt-3 flex items-center gap-2 rounded-[14px] px-2.5 py-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0B0112] text-white">
                <Store className="h-3.5 w-3.5" aria-hidden />
              </span>
              <span className="min-w-0 text-[12px] leading-tight">
                <span className="block truncate font-semibold text-[#0B0112]">
                  Sold by {partner.name}
                </span>
                <span className="block truncate text-[#6B6573]">
                  Checkout on {partner.name}
                </span>
              </span>
            </div>
          ) : priceNum > 0 && charityAmount > 0 ? (
            <div className="ap-pcard__impact mt-3 flex items-center gap-2 rounded-[14px] px-2.5 py-2">
              <span className="relative flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#611192] text-white">
                {hasCharityLogo ? (
                  <Image
                    src={charitySrc}
                    alt=""
                    width={24}
                    height={24}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <HeartHandshake className="h-3.5 w-3.5" aria-hidden />
                )}
              </span>
              <span className="min-w-0 text-[12px] leading-tight">
                <span className="block font-semibold text-[#611192]">
                  {t('card.toCharity', {
                    amount: formatMoney(charityAmount, locale),
                  })}
                </span>
                <span className="block truncate text-[#6B6573]">
                  {charityImageAlt}
                </span>
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
