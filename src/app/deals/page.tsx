import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/siteSeo';
import { TOPIC_KEYWORDS } from '@/lib/seoKeywords';
import DealsPage from '@/views/deals/DealsPage';

export const metadata: Metadata = pageMetadata({
  title: 'Deals and Offers: Price Drops and Seasonal Sales',
  description:
    'Today’s best deals on fashion, bags, homeware and tech: price drops from Angelpage sellers and charity shops plus offers from Amazon, eBay and other stores.',
  path: '/deals',
  keywords: [...TOPIC_KEYWORDS.deals, 'Angelpage deals'],
});

export default function Page() {
  return <DealsPage />;
}
