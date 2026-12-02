'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import './shop-filters.css';
import ShopFilters, {
  availableFilters,
  filterCount,
  type FilterKey,
  type ShopFilterState,
} from './ShopFilters';

type BarProduct = Parameters<typeof availableFilters>[0][number];

const LABELS: Record<FilterKey, string> = {
  category: 'Category',
  type: 'Type',
  price: 'Price',
  condition: 'Condition',
  brand: 'Brand',
  delivery: 'Delivery',
};

/**
 * Desktop filters as a row of dropdowns above the grid (replaces the left
 * rail, so the products get the full width). One dropdown open at a time;
 * closes on outside click or Escape. Changes apply immediately.
 */
export default function FilterBar({
  products,
  value,
  onChange,
  hideCategory = false,
}: {
  products: BarProduct[];
  value: ShopFilterState;
  onChange: (next: ShopFilterState) => void;
  hideCategory?: boolean;
}) {
  const [open, setOpen] = useState<FilterKey | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const keys = availableFilters(products, hideCategory);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      ref={ref}
      className="flex min-w-0 flex-wrap items-center gap-2"
      role="group"
      aria-label="Filters"
    >
      {keys.map(k => {
        const n = filterCount(value, k);
        const isOpen = open === k;
        return (
          <div key={k} className="relative">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-haspopup="dialog"
              onClick={() => setOpen(isOpen ? null : k)}
              className={`ap-filter-btn ${n ? 'is-active' : ''} ${isOpen ? 'is-open' : ''}`}
            >
              {LABELS[k]}
              {n ? <span className="ap-filter-btn__count">{n}</span> : null}
              <ChevronDown
                className={`h-4 w-4 transition ${isOpen ? 'rotate-180' : ''}`}
                aria-hidden
              />
            </button>
            {isOpen ? (
              <div
                role="dialog"
                aria-label={`${LABELS[k]} filter`}
                className="ap-filter-pop"
              >
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-[13px] font-semibold tracking-[0.12em] text-[#8A888C] uppercase">
                    {LABELS[k]}
                  </p>
                  {n ? (
                    <button
                      type="button"
                      className="text-[13px] font-semibold text-[#611192] hover:underline"
                      onClick={() =>
                        onChange(
                          k === 'price'
                            ? { ...value, priceMin: '', priceMax: '' }
                            : {
                                ...value,
                                [k === 'type' ? 'subCategory' : k]: [],
                              }
                        )
                      }
                    >
                      Reset
                    </button>
                  ) : null}
                </div>
                <ShopFilters
                  products={products}
                  value={value}
                  onChange={onChange}
                  hideCategory={hideCategory}
                  only={k}
                />
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
