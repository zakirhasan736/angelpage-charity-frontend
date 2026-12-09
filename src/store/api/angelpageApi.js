import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

let apiAuthToken = null;

export const setApiAuthToken = token => {
  apiAuthToken = token || null;
};

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: headers => {
    if (apiAuthToken) {
      headers.set('Authorization', `Bearer ${apiAuthToken}`);
    }
    return headers;
  },
});

// The shopper's market (US / GB / CA from the country cookie; US by default).
// Catalogue endpoints use it to show that region's products in its currency.
const currentMarket = () => {
  if (typeof document === 'undefined') return 'US';
  const m = document.cookie.match(/(?:^|; )angelpage-country=(US|CA|GB)/);
  return m?.[1] || 'US';
};
const baseQuery = (args, api, extra) => {
  const req = typeof args === 'string' ? { url: args } : { ...args };
  if (!req.method || req.method === 'GET') {
    req.params = { market: currentMarket(), ...(req.params || {}) };
  }
  return rawBaseQuery(req, api, extra);
};

export const angelpageApi = createApi({
  reducerPath: 'angelpageApi',
  baseQuery,
  tagTypes: [
    'Product',
    'ProductList',
    'CharityList',
    'BlogList',
    'Blog',
    'EventList',
    'Event',
    'Campaign',
    'Alerts',
  ],
  keepUnusedDataFor: 300,
  endpoints: builder => ({
    getProductDetails: builder.query({
      query: slug => ({
        url: `/products/details/${slug}`,
        params: { isArchived: false },
      }),
      transformResponse: response => response.product,
      providesTags: (result, error, slug) => [{ type: 'Product', id: slug }],
    }),
    getLatestProducts: builder.query({
      query: () => ({
        url: '/products/listing/latest-products',
        params: { isArchived: false, status: 'LIVE' },
      }),
      transformResponse: response => response.products || [],
      providesTags: [{ type: 'ProductList', id: 'LATEST' }],
    }),
    getProductsByCategoryPath: builder.query({
      query: category => ({
        url: `/products/category/${category}`,
        params: { isArchived: false, status: 'LIVE' },
      }),
      transformResponse: response => response.products || [],
      providesTags: (result, error, category) => [
        { type: 'ProductList', id: `CATEGORY-${category}` },
      ],
    }),
    getCategoryProducts: builder.query({
      query: ({ category = '', subcategory = '', status = 'LIVE' } = {}) => ({
        url: '/products/category',
        params: { category, subcategory, status },
      }),
      transformResponse: response => response.products || [],
      providesTags: (result, error, arg) => [
        {
          type: 'ProductList',
          id: `CAT-${arg?.category || 'all'}-${arg?.subcategory || ''}`,
        },
      ],
    }),
    getAllProducts: builder.query({
      query: (params = {}) => ({
        url: '/products/all',
        params: { status: 'LIVE', ...params },
      }),
      transformResponse: response => response.products || [],
      providesTags: (result, error, params) => [
        {
          type: 'ProductList',
          id: params?.promoted ? 'PROMOTED' : 'ALL',
        },
      ],
    }),
    getRelatedProducts: builder.query({
      query: ({ category }) => ({
        url: '/products/related',
        params: { category, isArchived: false, status: 'LIVE' },
      }),
      transformResponse: response => response.products || [],
      providesTags: (result, error, { category }) => [
        { type: 'ProductList', id: `RELATED-${category}` },
      ],
    }),
    getCharities: builder.query({
      query: ({ page = 1, limit = 12, search = '' } = {}) => ({
        url: '/charity/charities',
        params: { page, limit, search },
      }),
      providesTags: (result, error, { page, search }) => [
        { type: 'CharityList', id: `${page}-${search || ''}` },
      ],
    }),
    getBlogPosts: builder.query({
      query: ({ limit } = {}) => ({
        url: '/blog',
        params: limit ? { limit } : undefined,
      }),
      transformResponse: response => response.posts || [],
      providesTags: [{ type: 'BlogList', id: 'LIST' }],
    }),
    getBlogBySlug: builder.query({
      query: slug => `/blog/slug/${slug}`,
      transformResponse: response => response.post,
      providesTags: (result, error, slug) => [{ type: 'Blog', id: slug }],
    }),
    getEvents: builder.query({
      query: ({ limit = 24, eventType, featured } = {}) => ({
        url: '/events',
        params: {
          limit,
          ...(eventType ? { eventType } : {}),
          ...(featured ? { featured: 'true' } : {}),
        },
      }),
      transformResponse: response => response.events || [],
      providesTags: (result, error, { eventType }) => [
        { type: 'EventList', id: eventType || 'ALL' },
      ],
    }),
    getEventBySlug: builder.query({
      query: slug => `/events/slug/${slug}`,
      transformResponse: response => response.event,
      providesTags: (result, error, slug) => [{ type: 'Event', id: slug }],
    }),
    // ── deals, seasonal campaigns, price alerts, shopping assistant ──
    getDeals: builder.query({
      query: ({
        origin = '',
        category = '',
        limit = 24,
        sort = 'deals',
      } = {}) => ({
        url: '/products/all',
        params: {
          deals: 'true',
          sort,
          limit,
          ...(origin ? { origin } : {}),
          ...(category ? { category } : {}),
        },
      }),
      transformResponse: response => response.products || [],
      providesTags: [{ type: 'ProductList', id: 'DEALS' }],
    }),
    getOriginCounts: builder.query({
      query: () => '/products/origins',
      transformResponse: response => response?.counts || {},
    }),
    getActiveCampaigns: builder.query({
      query: (market = '') => ({
        url: '/campaigns/active',
        params: market ? { market } : {},
      }),
      transformResponse: response => ({
        live: response?.live || [],
        upcoming: response?.upcoming || [],
      }),
      providesTags: [{ type: 'Campaign', id: 'ACTIVE' }],
    }),
    getCampaign: builder.query({
      query: ({ key, origin = '', sort = '' }) => ({
        url: `/campaigns/${key}`,
        params: { ...(origin ? { origin } : {}), ...(sort ? { sort } : {}) },
      }),
      providesTags: (result, error, { key }) => [{ type: 'Campaign', id: key }],
    }),
    getMyAlerts: builder.query({
      query: () => '/alerts',
      providesTags: [{ type: 'Alerts', id: 'MINE' }],
    }),
    getProductAlert: builder.query({
      query: productId => `/alerts/product/${productId}`,
      providesTags: (result, error, productId) => [
        { type: 'Alerts', id: productId },
      ],
    }),
    createPriceAlert: builder.mutation({
      query: ({ productId, targetPrice }) => ({
        url: '/alerts',
        method: 'POST',
        body: { productId, ...(targetPrice ? { targetPrice } : {}) },
      }),
      invalidatesTags: (result, error, { productId }) => [
        { type: 'Alerts', id: 'MINE' },
        { type: 'Alerts', id: productId },
      ],
    }),
    deletePriceAlert: builder.mutation({
      query: productId => ({
        url: `/alerts/product/${productId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, productId) => [
        { type: 'Alerts', id: 'MINE' },
        { type: 'Alerts', id: productId },
      ],
    }),
    setDealAlerts: builder.mutation({
      query: enabled => ({
        url: '/alerts/deals',
        method: 'PUT',
        body: { enabled },
      }),
      invalidatesTags: [{ type: 'Alerts', id: 'MINE' }],
    }),
    askShopAssistant: builder.mutation({
      query: ({ messages, context }) => ({
        url: '/ai/shop-assistant',
        method: 'POST',
        body: { messages, context },
      }),
    }),
  }),
});

export const {
  useGetProductDetailsQuery,
  useLazyGetProductDetailsQuery,
  useGetLatestProductsQuery,
  useGetProductsByCategoryPathQuery,
  useGetCategoryProductsQuery,
  useGetAllProductsQuery,
  useGetRelatedProductsQuery,
  useGetCharitiesQuery,
  useGetBlogPostsQuery,
  useGetBlogBySlugQuery,
  useGetEventsQuery,
  useGetEventBySlugQuery,
  useGetDealsQuery,
  useGetOriginCountsQuery,
  useGetActiveCampaignsQuery,
  useGetCampaignQuery,
  useGetMyAlertsQuery,
  useGetProductAlertQuery,
  useCreatePriceAlertMutation,
  useDeletePriceAlertMutation,
  useSetDealAlertsMutation,
  useAskShopAssistantMutation,
} = angelpageApi;
