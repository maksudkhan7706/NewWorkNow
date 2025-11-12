import apiSlice from './api';
import {
  SavedSearch,
  SavedSearchResponse,
  CreateSavedSearchPayload,
  UpdateSavedSearchPayload,
} from '@/types/savedSearch';

export const savedSearchApiSlice = apiSlice.injectEndpoints({
  endpoints: builder => ({
    getSavedSearches: builder.query<
      {searches: SavedSearch[]; hasMore: boolean},
      {page: number; limit: number}
    >({
      query: ({page, limit}) => ({
        url: '/saved-searches',
        params: {page, limit},
      }),
      transformResponse: (response: {data: SavedSearchResponse}, _, arg) => {
        const {savedSearches, total} = response.data;
        const fetchedSoFar = arg.page * arg.limit;
        return {
          searches: savedSearches,
          hasMore: fetchedSoFar < total,
        };
      },
      serializeQueryArgs: ({endpointName, queryArgs}) =>
        `${endpointName}-${queryArgs.page}`,

      merge: (currentCache, newCache, {arg}) => {
        if (arg.page === 1) {
          currentCache.searches = newCache.searches;
        } else {
          currentCache.searches.push(...newCache.searches);
        }
        currentCache.hasMore = newCache.hasMore;
      },
    }),

    getSavedSearch: builder.query<SavedSearch, string>({
      query: searchId => ({
        url: `/saved-searches/${searchId}`,
      }),
      transformResponse: (response: {data: SavedSearch}) => response.data,
    }),

    createSavedSearch: builder.mutation<SavedSearch, CreateSavedSearchPayload>(
      {
        query: payload => ({
          url: '/saved-searches',
          method: 'POST',
          body: payload,
        }),
        transformResponse: (response: {data: SavedSearch}) => response.data,
      },
    ),

    updateSavedSearch: builder.mutation<
      SavedSearch,
      {searchId: string; payload: UpdateSavedSearchPayload}
    >({
      query: ({searchId, payload}) => ({
        url: `/saved-searches/${searchId}`,
        method: 'PATCH',
        body: payload,
      }),
      transformResponse: (response: {data: SavedSearch}) => response.data,
    }),

    deleteSavedSearch: builder.mutation<any, string>({
      query: searchId => ({
        url: `/saved-searches/${searchId}`,
        method: 'DELETE',
      }),
      transformResponse: (response: {data: any}) => response.data,
    }),
  }),
});

export const {
  useGetSavedSearchesQuery,
  useLazyGetSavedSearchesQuery,
  useGetSavedSearchQuery,
  useCreateSavedSearchMutation,
  useUpdateSavedSearchMutation,
  useDeleteSavedSearchMutation,
} = savedSearchApiSlice;

