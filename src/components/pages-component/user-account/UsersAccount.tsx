'use client';
import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import FullScreenLoader from '@/components/common/loading/FullScreenLoader';
import { useSearchParams } from 'next/navigation';
import axios from 'axios';
import BannerSection from './Banner';
import DeleteAccountPanel from '@/components/account/DeleteAccountPanel';
import { Product } from '@/types/productTypes';
import AnalyticsPage from './Analytics';
import UsersAccountInfoMain from './Account';
import ListingsManager from '@/components/account/ListingsManager';
import OrdersWorkspace from '@/components/account/OrdersWorkspace';
import LogoutButton from '@/components/elements/button/LogoutButton';
import AccountMessagingPanel from '@/components/account/AccountMessagingPanel';
import NotificationsCentre from '@/components/account/NotificationsCentre';
import PriceAlertsPanel from '@/components/alerts/PriceAlertsPanel';
import UserEarningsPanel from '@/components/account/UserEarningsPanel';
import AffiliateDashboard from '@/components/affiliate/AffiliateDashboard';
import SocialDashboard from '@/components/social/SocialDashboard';
import GalleryPanel from '@/components/gallery/GalleryPanel';
import {
  type AccountTab,
  type AccountTabGroup,
} from '@/components/account/AccountTabNav';
import DashboardLayout from '@/components/account/DashboardLayout';

interface ProductResponse {
  products: Product[];
}

const USER_TABS: AccountTab[] = [
  { id: 'analytics', label: 'Analytics' },
  { id: 'account', label: 'Account' },
  { id: 'listings', label: 'Listings' },
  { id: 'affiliate', label: 'Affiliate' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'social', label: 'Social' },
  { id: 'sold', label: 'Sold' },
  { id: 'bought', label: 'Bought' },
  { id: 'alerts', label: 'Price alerts' },
  { id: 'messages', label: 'Messages' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'earnings', label: 'Earnings' },
  { id: 'delete', label: 'Delete account' },
];

const USER_TAB_GROUPS: AccountTabGroup[] = [
  {
    id: 'selling',
    label: 'Selling',
    tabIds: ['listings', 'sold', 'earnings', 'affiliate'],
  },
  { id: 'buying', label: 'Buying', tabIds: ['bought', 'alerts'] },
  { id: 'inbox', label: 'Inbox', tabIds: ['messages', 'notifications'] },
  { id: 'content', label: 'Content', tabIds: ['gallery', 'social'] },
];

const UsersAccount = () => {
  const searchParams = useSearchParams();
  const tabFromUrl = searchParams?.get('tab');
  const initialTab =
    tabFromUrl && USER_TABS.some(t => t.id === tabFromUrl)
      ? tabFromUrl
      : 'analytics';
  const [activeTabId, setActiveTabId] = useState(initialTab);
  const { data: session } = useSession() || {};
  const [productsCount, setProductsCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (tabFromUrl && USER_TABS.some(t => t.id === tabFromUrl)) {
      setActiveTabId(tabFromUrl);
    }
  }, [tabFromUrl]);

  const fetchUserProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get<ProductResponse>(
        `${process.env.NEXT_PUBLIC_API_URL}/products/listings`,
        {
          params: { role: 'USER' },
          headers: { Authorization: `Bearer ${session?.token}` },
        }
      );
      setProductsCount(response.data.products.length);
    } catch (error) {
      console.error('Error fetching user products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.token) fetchUserProducts();
  }, [session?.token]);

  if (!session) {
    return <FullScreenLoader />;
  }

  const tabsWithBadges: AccountTab[] = USER_TABS.map(tab =>
    tab.id === 'listings' && !loading ? { ...tab, badge: productsCount } : tab
  );

  return (
    <div className="charity-account-main-wrapper">
      <div className={activeTabId === 'analytics' ? '' : 'max-[991px]:hidden'}>
        <BannerSection />
      </div>
      <DashboardLayout
        tabs={tabsWithBadges}
        groups={USER_TAB_GROUPS}
        activeTabId={activeTabId}
        onTabChange={setActiveTabId}
        trailing={<LogoutButton />}
        title="Seller dashboard"
      >
        {activeTabId === 'analytics' && (
          <li className="tabs-cont-item">
            <AnalyticsPage />
          </li>
        )}
        {activeTabId === 'account' && (
          <li className="tabs-cont-item">
            <UsersAccountInfoMain />
          </li>
        )}
        {activeTabId === 'listings' && (
          <li className="tabs-cont-item">
            <ListingsManager role="USER" />
          </li>
        )}
        {activeTabId === 'affiliate' && (
          <li className="tabs-cont-item">
            <AffiliateDashboard />
          </li>
        )}
        {activeTabId === 'gallery' && (
          <li className="tabs-cont-item">
            <GalleryPanel />
          </li>
        )}
        {activeTabId === 'social' && (
          <li className="tabs-cont-item">
            <SocialDashboard />
          </li>
        )}
        {activeTabId === 'sold' && (
          <li className="tabs-cont-item">
            <OrdersWorkspace mode="sold" />
          </li>
        )}
        {activeTabId === 'bought' && (
          <li className="tabs-cont-item">
            <OrdersWorkspace mode="bought" />
          </li>
        )}
        {activeTabId === 'alerts' && (
          <li className="tabs-cont-item">
            <PriceAlertsPanel />
          </li>
        )}
        {activeTabId === 'messages' && (
          <li className="tabs-cont-item">
            <AccountMessagingPanel />
          </li>
        )}
        {activeTabId === 'notifications' && (
          <li className="tabs-cont-item">
            <NotificationsCentre />
          </li>
        )}
        {activeTabId === 'earnings' && (
          <li className="tabs-cont-item">
            <UserEarningsPanel />
          </li>
        )}
        {activeTabId === 'delete' && (
          <li className="tabs-cont-item">
            <DeleteAccountPanel />
          </li>
        )}
      </DashboardLayout>
    </div>
  );
};

export default UsersAccount;
