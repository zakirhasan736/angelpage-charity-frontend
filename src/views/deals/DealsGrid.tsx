'use client';

import React, { useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import ProductList from '@/components/product/ProductList';
import ProductSkeletonCard from '@/components/common/cards/product/productskeletonCard';
import SourceFilter, {
  matchesSource,
  type SourceKey,
} from '@/components/product/shop/SourceFilter';
import { productDeal } from '@/lib/productOrigin';

type Item = Record<string, unknown> & { price?: number | string };

/** Source chips + a grid, used by /deals and the campaign pages. */
export default function DealsGrid({
  products,
  loading,
  empty,
  sortByDiscount = true,
}: {
  products: Item[];
  loading?: boolean;
  empty: React.ReactNode;
  sortByDiscount?: boolean;
}) {
  const { status } = useSession() || {};
  const [where, setWhere] = useState<SourceKey>('');
  const [visible, setVisible] = useState(24);
  const list = useMemo(() => {
    const out = products.filter(p => matchesSource(p as never, where));
    if (sortByDiscount)
      out.sort(
        (a, b) =>
          (productDeal(b as never)?.percentOff || 0) -
          (productDeal(a as never)?.percentOff || 0)
      );
    return out;
  }, [products, where, sortByDiscount]);

  return (
    <div>
      <SourceFilter
        products={products as never[]}
        value={where}
        onChange={setWhere}
      />
      <div className="ap-shop-grid mt-6">
        {loading ? (
          <div className="product-list grid gap-x-5 gap-y-9">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductSkeletonCard key={i} />
            ))}
          </div>
        ) : list.length ? (
          <ProductList
            products={list.slice(0, visible)}
            isLoggedIn={status === 'authenticated'}
          />
        ) : (
          empty
        )}
      </div>
      {list.length > visible ? (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setVisible(v => v + 24)}
            className="h-12 rounded-full border border-[#0B0112] px-8 text-[15px] font-semibold text-[#0B0112] transition hover:bg-[#0B0112] hover:text-white"
          >
            Show more
          </button>
        </div>
      ) : null}
    </div>
  );
}
