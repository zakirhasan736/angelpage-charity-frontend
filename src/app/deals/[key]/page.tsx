import type { Metadata } from 'next';
import JsonLd from '@/components/seo/JsonLd';
import { absoluteUrl, pageMetadata } from '@/lib/siteSeo';
import {
  breadcrumbNode,
  graph,
  webPageNode,
  type Crumb,
} from '@/lib/seoSchema';
import { TOPIC_KEYWORDS } from '@/lib/seoKeywords';
import { serverFetch } from '@/lib/server-api';
import CampaignPage from '@/views/deals/CampaignPage';

type Params = { params: Promise<{ key: string }> };
type CampaignInfo = {
  key: string;
  name: string;
  headline?: string;
  blurb?: string;
  keywords?: string[];
  eventDate?: string;
  startsAt?: string;
  endsAt?: string;
  markets?: string[];
};
type CampaignResponse = { campaign?: CampaignInfo };

const load = (key: string) =>
  serverFetch<CampaignResponse>(`/campaigns/${encodeURIComponent(key)}`, {
    revalidate: 600,
    params: { limit: 1 },
  });

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { key } = await params;
  const c = (await load(key))?.campaign;
  const year = c?.eventDate ? new Date(c.eventDate).getUTCFullYear() : '';
  return pageMetadata({
    title: c
      ? `${c.name} ${year} Deals: ${c.headline || 'Gifts and Offers'}`
      : 'Seasonal Deals',
    description: c?.blurb
      ? `${c.blurb} Compare prices from Amazon, eBay, sellers and charity shops.`
      : 'Seasonal gifts, outfits and deals on Angelpage.',
    path: `/deals/${key}`,
    keywords: c
      ? [
          `${c.name} deals`,
          `${c.name} sale`,
          `${c.name} gifts`,
          ...(c.keywords || []).slice(0, 6),
          ...TOPIC_KEYWORDS.deals.slice(0, 3),
        ]
      : undefined,
    noindex: !c,
  });
}

export default async function Page({ params }: Params) {
  const { key } = await params;
  const c = (await load(key))?.campaign;
  const crumbs: Crumb[] = [
    { name: 'Home', path: '/' },
    { name: 'Deals', path: '/deals' },
    ...(c ? [{ name: c.name, path: `/deals/${key}` }] : []),
  ];
  return (
    <>
      {c ? (
        <JsonLd
          data={graph([
            webPageNode({
              title: `${c.name} deals`,
              description: c.blurb || c.name,
              path: `/deals/${key}`,
              crumbs,
            }),
            breadcrumbNode(crumbs),
            {
              '@type': 'SaleEvent',
              '@id': `${absoluteUrl(`/deals/${key}`)}#sale`,
              name: `${c.name} deals on Angelpage`,
              description: c.blurb || c.headline,
              url: absoluteUrl(`/deals/${key}`),
              startDate: c.startsAt,
              endDate: c.endsAt,
              eventAttendanceMode:
                'https://schema.org/OnlineEventAttendanceMode',
              location: {
                '@type': 'VirtualLocation',
                url: absoluteUrl(`/deals/${key}`),
              },
              organizer: {
                '@type': 'Organization',
                name: 'Angelpage',
                url: absoluteUrl('/'),
              },
            },
          ])}
        />
      ) : null}
      <CampaignPage campaignKey={key} />
    </>
  );
}
