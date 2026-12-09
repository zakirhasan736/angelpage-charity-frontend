import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/siteSeo';
import { serverFetch } from '@/lib/server-api';
import CampaignPage from '@/views/deals/CampaignPage';

type Params = { params: Promise<{ key: string }> };
type CampaignResponse = {
  campaign?: { name: string; headline?: string; blurb?: string };
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { key } = await params;
  const data = await serverFetch<CampaignResponse>(
    `/campaigns/${encodeURIComponent(key)}`,
    {
      revalidate: 600,
      params: { limit: 1 },
    }
  );
  const c = data?.campaign;
  return pageMetadata({
    title: c
      ? `${c.name}: ${c.headline || 'Gifts and Deals'}`
      : 'Seasonal Deals',
    description: c?.blurb || 'Seasonal gifts, outfits and deals on Angelpage.',
    path: `/deals/${key}`,
    noindex: !c,
  });
}

export default async function Page({ params }: Params) {
  const { key } = await params;
  return <CampaignPage campaignKey={key} />;
}
