'use client';

import { useEffect, useState } from 'react';
import { readCountryCode, type MarketCountry } from '@/lib/marketPreference';

/** The shopper's market (US, CA, GB) once known on the client; '' before. */
export function useMarket(): MarketCountry | '' {
  const [market, setMarket] = useState<MarketCountry | ''>('');
  useEffect(() => {
    setMarket(readCountryCode() || '');
  }, []);
  return market;
}
