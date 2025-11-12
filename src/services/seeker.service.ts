import apiSlice from './api';
import {SeekerItem, SeekerListResponse} from '@/types/seeker';

export const seekerApiSlice = apiSlice.injectEndpoints({
  endpoints: builder => ({
    fetchSeekers: builder.query<
      {seekers: SeekerItem[]; hasMore: boolean},
      {page: number; limit: number; search?: string}
    >({
      query: ({page, limit, search}) => ({
        url: '/jobs/seekers-applied-and-assigned',
        params: {
          page,
          limit,
          ...(search ? {seekerName: search} : {}),
        },
      }),
      transformResponse: (response: {data: SeekerListResponse}, _, arg) => {
        const {seekers, pagination} = response.data;
        const fetchedSoFar = arg.page * arg.limit;
        return {
          seekers,
          hasMore: fetchedSoFar < pagination.totalItems,
        };
      },
      serializeQueryArgs: ({endpointName, queryArgs}) =>
        `${endpointName}-${queryArgs.search ?? ''}-${queryArgs.page}`,

      merge: (currentCache, newCache, {arg}) => {
        if (arg.page === 1) {
          currentCache.seekers = newCache.seekers;
        } else {
          currentCache.seekers.push(...newCache.seekers);
        }
        currentCache.hasMore = newCache.hasMore;
      },
    }),

    getSeekerDetails: builder.query<
      SeekerItem,
      {seekerId: string; applicationId?: string}
    >({
      query: ({seekerId, applicationId}) => ({
        url: `/jobs/seekers/${seekerId}/detail`,
        params: {...(applicationId ? {applicationId} : {})},
      }),
      transformResponse: (response: {data: SeekerItem}) => response.data,
    }),
  }),
});

export const {
  useFetchSeekersQuery,
  useLazyFetchSeekersQuery,
  useGetSeekerDetailsQuery,
} = seekerApiSlice;

