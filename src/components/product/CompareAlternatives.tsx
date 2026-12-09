'use client';

import { formatPrice } from '@/lib/price';
import React, { useMemo } from 'react';
import Link from 'next/link';
import Image from '@/components/common/SafeImage';
import { Sparkles, TrendingDown } from 'lucide-react';
import { useGetAllProductsQuery } from '@/store/api/angelpageApi';
import { productDeal, productOrigin, ORIGIN_META } from '@/lib/productOrigin';
import { affiliatePartner, affiliateLinkProps } from '@/lib/affiliate';
import OriginBadge, {
  originChipLabel,
} from '@/components/common/origin/OriginBadge';
import { openShopAssistant } from '@/components/assistant/openShopAssistant';

type P = Record<string, any>;

const money = (n: number, currency?: string | null) => formatPrice(n, currency);

/**
 * "Compare similar": this item against the cheapest similar items from any
 * source (Angelpage sellers, charity shops, Amazon, eBay, other stores), with
 * price, deal, who sells it, condition and where you pay.
 */
export default function CompareAlternatives({ product }: { product: P }) {
  const price = Number(product.price) || 0;
  const id = String(product.id || product._id || '');
  const { data = [], isLoading } = useGetAllProductsQuery(
    {
      category: product.category,
      minPrice: price ? Math.floor(price * 0.4) : undefined,
      maxPrice: price ? Math.ceil(price * 1.6) : undefined,
      sort: 'price_asc',
      limit: 12,
    },
    { skip: !product.category }
  );

  const rows = useMemo(() => {
    const alts = (data as P[])
      .filter(p => String(p._id || p.id) !== id)
      .slice(0, 3);
    return [{ ...product, _id: id, isThis: true }, ...alts];
  }, [data, product, id]);

  if (isLoading || rows.length < 2) return null;
  const cheapest = rows.reduce(
    (a, b) => (Number(b.price) < Number(a.price) ? b : a),
    rows[0]
  );
  const save = price - Number(cheapest.price);

  return (
    <section
      aria-labelledby="pdp-compare"
      className="custom-container mt-14 sm:mt-10"
    >
      <div className="rounded-[28px] border border-[#ECE8EE] bg-white p-7 sm:rounded-[22px] sm:p-4">
        <div className="flex items-end justify-between gap-4 sm:flex-col sm:items-start">
          <div>
            <h2 id="pdp-compare" className="ap-pdp-h">
              Compare similar items
            </h2>
            <p className="mt-1 text-[14px] text-[#5D5866]">
              {save > 0.5 ? (
                <>
                  <TrendingDown
                    className="mr-1 inline h-4 w-4 text-[#0F7A4F]"
                    aria-hidden
                  />
                  A similar item is{' '}
                  <strong className="text-[#0F7A4F]">
                    {money(save, product.currency)} cheaper
                  </strong>
                  .
                </>
              ) : (
                'This is the best price among similar items right now.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              openShopAssistant({
                prompt: `Compare "${product.name}" with cheaper or better alternatives`,
                productId: id,
              })
            }
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F5EEFA] px-4 text-[13.5px] font-semibold text-[#611192] transition hover:bg-[#EBDDF5]"
          >
            <Sparkles className="h-4 w-4" aria-hidden /> Ask the assistant
          </button>
        </div>

        <div className="ap-no-scrollbar mt-5 overflow-x-auto">
          <table className="w-full min-w-[640px] border-separate border-spacing-0 text-left text-[13.5px]">
            <thead>
              <tr className="text-[11.5px] font-semibold tracking-[0.1em] text-[#8A888C] uppercase">
                <th className="pb-3 font-semibold">Item</th>
                <th className="pb-3 font-semibold">Price</th>
                <th className="pb-3 font-semibold">Sold by</th>
                <th className="pb-3 font-semibold">Condition</th>
                <th className="pb-3 font-semibold">Where you pay</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => {
                const o = productOrigin(r);
                const d = productDeal(r);
                const partner = affiliatePartner(r);
                const href = partner
                  ? undefined
                  : `/product/${r.slug || r._id}`;
                const linkProps = partner
                  ? affiliateLinkProps(partner, String(r._id))
                  : { href: href! };
                const best = r === cheapest && rows.length > 1;
                return (
                  <tr
                    key={String(r._id)}
                    className={r.isThis ? 'bg-[#FBF7FD]' : ''}
                  >
                    <td className="border-t border-[#F0ECF2] py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#F3EEF6]">
                          {r.images?.[0]?.url ? (
                            <Image
                              src={r.images[0].url}
                              alt=""
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          ) : null}
                        </span>
                        <span className="min-w-0">
                          {r.isThis ? (
                            <span className="block text-[11px] font-semibold text-[#611192]">
                              This item
                            </span>
                          ) : null}
                          <Link
                            {...linkProps}
                            className="line-clamp-2 font-medium text-[#0B0112] hover:text-[#611192]"
                          >
                            {r.name}
                          </Link>
                        </span>
                      </div>
                    </td>
                    <td className="border-t border-[#F0ECF2] py-3 pr-4 whitespace-nowrap">
                      <span
                        className={`font-semibold ${d ? 'text-[#C8102E]' : 'text-[#0B0112]'}`}
                      >
                        {money(Number(r.price), r.currency)}
                      </span>
                      {d ? (
                        <s className="ml-1.5 text-[12px] text-[#8A888C]">
                          {money(d.wasPrice, r.currency)}
                        </s>
                      ) : null}
                      {best ? (
                        <span className="ml-2 rounded-full bg-[#E8F6EF] px-2 py-0.5 text-[11px] font-semibold text-[#0F5132]">
                          Lowest
                        </span>
                      ) : null}
                    </td>
                    <td className="border-t border-[#F0ECF2] py-3 pr-4">
                      <OriginBadge origin={o} />
                      {o.label !== originChipLabel(o) ? (
                        <span className="mt-1 block max-w-[160px] truncate text-[12px] text-[#6B6672]">
                          {o.label}
                        </span>
                      ) : null}
                    </td>
                    <td className="border-t border-[#F0ECF2] py-3 pr-4 text-[#2A2730]">
                      {r.condition || '—'}
                    </td>
                    <td className="border-t border-[#F0ECF2] py-3 text-[#2A2730]">
                      {o.partner
                        ? `On ${o.label}`
                        : ORIGIN_META[o.type].checkout}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
