import apiSlice from './api';
import {Application, ApplicationListingResponse} from '@/types/application';

// services/application.service.ts
export const applicationApiSlice = apiSlice.injectEndpoints({
  endpoints: builder => ({
    fetchApplications: builder.query<
      {applications: Application[]; hasMore: boolean},
      {page: number; limit: number; search: string}
    >({
      query: ({page, limit, search}) => {
        console.log('Fetching applications with:', {page, limit, search});
        return {
          url: '/jobs/job-applications',
          params: {page, limit, searchText: search},
        };
      },

      transformResponse: (
        response: {data: ApplicationListingResponse},
        _,
        arg,
      ) => {
        const {data} = response;
        const {applications, total} = data;
        const fetchedSoFar = arg.page * arg.limit;
        return {
          applications: applications,
          hasMore: fetchedSoFar < total,
        };
      },

      serializeQueryArgs: ({endpointName, queryArgs}) =>
        `${endpointName}-${queryArgs.search}-${queryArgs.page}`,

      merge: (currentCache, newCache, {arg}) => {
        // If it's the first page and a new search, replace the data
        if (arg.page === 1) {
          currentCache.applications = newCache.applications;
        } else {
          currentCache.applications.push(...newCache.applications);
        }
        currentCache.hasMore = newCache.hasMore;
      },

      forceRefetch({currentArg, previousArg}) {
        console.log('first====', currentArg, previousArg);
        if (!previousArg) return true;
        return currentArg?.search !== previousArg?.search;
      },
    }),
  }),
});

export const {useFetchApplicationsQuery, useLazyFetchApplicationsQuery} =
  applicationApiSlice;
