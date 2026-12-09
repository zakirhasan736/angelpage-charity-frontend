import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import JsonLd from '@/components/seo/JsonLd';
import {
  fetchProductDetails,
  productIndexState,
  serverFetch,
} from '@/lib/server-api';
import { shopHref } from '@/lib/shopUrls';
import { categoryKeywords } from '@/lib/seoKeywords';
import { absoluteUrl, pageMetadata } from '@/lib/siteSeo';
import {
  breadcrumbNode,
  graph,
  webPageNode,
  type Crumb,
} from '@/lib/seoSchema';
import {
  buildOgDescription,
  buildProductUrlForSlug,
} from '@/utils/buildProductShareMessage';

const REGION_NAME: Record<string, string> = { US: 'US', GB: 'GB', CA: 'CA' };

/** Partner store name for items bought on another site (Amazon, eBay…), else undefined. */
function partnerOf(product: Record<string, unknown>) {
  const o = product.origin as { partner?: boolean; label?: string } | undefined;
  if (o?.partner) return o.label;
  if (product.checkoutMode === 'ebay_redirect') return 'eBay';
  if (product.checkoutMode === 'affiliate_redirect')
    return String(product.affiliateStoreName || 'a partner store');
  return undefined;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProductDetails(slug);

  if (!product?.name) {
    return pageMetadata({
      title: 'Product',
      description:
        'Compare and shop new and pre-loved finds from Amazon, eBay, sellers and charity shops on Angelpage.',
      path: `/product/${slug}`,
      keywords: ['Angelpage product', 'deals', 'pre-loved'],
    });
  }

  const canonicalSlug = product.slug || slug;
  const description = buildOgDescription({
    productId: String(product._id || product.id || slug),
    slug: canonicalSlug,
    name: product.name,
    price: Number(product.price) || 0,
    charityProfit: product.charityProfit,
    charityName:
      product.charity?.charityName || product.selectCharityName || 'charity',
    description: product.additionalInfo || product.description,
    condition: product.condition,
    brand: product.brand,
    material: product.material,
    color: product.color,
    size: product.size,
    category: product.category,
    currency: String(product.currency || 'USD'),
    partnerName: partnerOf(product),
  });

  const state = productIndexState(product);
  return pageMetadata({
    title:
      product.brand &&
      !product.name.toLowerCase().includes(String(product.brand).toLowerCase())
        ? `${product.name} by ${product.brand}`
        : product.name,
    description,
    path: `/product/${canonicalSlug}`,
    // Sold, draft and pending items stay reachable for buyers but drop out of the index.
    noindex: state !== 'live',
    follow: true,
    image: product.images?.[0]?.url,
    keywords: [
      product.name,
      product.brand,
      product.category,
      partnerOf(product)
        ? undefined
        : product.charity?.charityName || product.selectCharityName,
      ...(product.category
        ? categoryKeywords(String(product.category).toLowerCase()).slice(0, 4)
        : ['pre-loved']),
      'Angelpage',
    ].filter((item): item is string => Boolean(item)),
  });
}

export default async function ProductLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await fetchProductDetails(slug);
  if (!product?.name) return children;

  const canonicalSlug = product.slug || slug;
  const path = `/product/${canonicalSlug}`;
  const url = buildProductUrlForSlug(canonicalSlug);
  const description =
    product.additionalInfo || product.description || product.name;
  // "New" / "New with tags" only: "Like new" is a used item
  const condition = /^new\b/i.test(String(product.condition || '').trim())
    ? 'https://schema.org/NewCondition'
    : 'https://schema.org/UsedCondition';
  const crumbs: Crumb[] = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/product' },
  ];
  if (product.category) {
    crumbs.push({
      name: product.category,
      path: shopHref(String(product.category)),
    });
  }
  crumbs.push({ name: product.name, path });

  const productId = String(product._id || product.id || '');
  const reviewData = productId
    ? await serverFetch<{
        summary?: { averageRating?: number; reviewCount?: number };
        reviews?: Array<{
          rating?: number;
          comment?: string;
          createdAt?: string;
          user?: { firstName?: string; lastName?: string };
        }>;
      }>(`/products/${productId}/reviews`, {
        revalidate: 300,
        tags: [`reviews-${productId}`],
      })
    : null;
  const reviewCount = Number(reviewData?.summary?.reviewCount || 0);
  const averageRating = Number(reviewData?.summary?.averageRating || 0);
  const reviews = (reviewData?.reviews ?? [])
    .filter(review => review.comment && Number(review.rating) > 0)
    .slice(0, 8)
    .map(review => ({
      '@type': 'Review',
      reviewBody: review.comment,
      datePublished: review.createdAt,
      author: {
        '@type': 'Person',
        name:
          [review.user?.firstName, review.user?.lastName]
            .filter(Boolean)
            .join(' ') || 'Angelpage buyer',
      },
      reviewRating: {
        '@type': 'Rating',
        ratingValue: Number(review.rating),
        bestRating: 5,
        worstRating: 1,
      },
    }));

  const productSchema: Record<string, unknown> = {
    '@type': 'Product',
    '@id': `${url}#product`,
    name: product.name,
    description,
    url,
    image: (product.images ?? []).map(image => image.url).filter(Boolean),
    sku: productId || canonicalSlug,
    category: product.category,
    mainEntityOfPage: absoluteUrl(path),
    brand: product.brand
      ? { '@type': 'Brand', name: product.brand }
      : undefined,
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: String(product.currency || 'USD'),
      price: Number(product.price || 0).toFixed(2),
      availability:
        productIndexState(product) === 'live'
          ? 'https://schema.org/InStock'
          : 'https://schema.org/SoldOut',
      itemCondition: condition,
      // who actually sells it: the partner store, the charity shop, the seller or Angelpage
      seller: {
        '@type': 'Organization',
        name:
          (product.origin as { label?: string } | undefined)?.label ||
          partnerOf(product) ||
          'Angelpage',
      },
      eligibleRegion: {
        '@type': 'Country',
        name: REGION_NAME[String(product.market || 'US')] || 'United States',
      },
    },
  };
  if (reviewCount > 0 && averageRating > 0 && averageRating <= 5) {
    productSchema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: averageRating,
      reviewCount,
      bestRating: 5,
      worstRating: 1,
    };
  }
  if (reviews.length) productSchema.review = reviews;

  return (
    <>
      <JsonLd
        data={graph([
          webPageNode({ title: product.name, description, path, crumbs }),
          breadcrumbNode(crumbs),
          productSchema,
        ])}
      />
      {children}
    </>
  );
}
