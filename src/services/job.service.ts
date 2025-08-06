import {Job, JobListingResponse} from '@/types/job';
import apiSlice from './api';

// services/job.service.ts
export const jobApiSlice = apiSlice.injectEndpoints({
  endpoints: builder => ({
    fetchJobs: builder.query<
      {jobs: Job[]; hasMore: boolean},
      {page: number; limit: number; search: string}
    >({
      query: ({page, limit, search}) => {
        console.log('Fetching jobs with:', {page, limit, search});
        return {
          url: '/jobs/listing',
          params: {page, limit, searchText: search},
        };
      },

      transformResponse: (response: {data: JobListingResponse}, _, arg) => {
        const {data} = response;
        const {jobs, total} = data;
        const fetchedSoFar = arg.page * arg.limit;
        return {
          jobs: jobs,
          hasMore: fetchedSoFar < total,
        };
      },

      serializeQueryArgs: ({endpointName, queryArgs}) =>
        `${endpointName}-${queryArgs.search}-${queryArgs.page}`,

      merge: (currentCache, newCache, {arg}) => {
        if (arg.page === 1) {
          currentCache.jobs = newCache.jobs;
        } else {
          currentCache.jobs.push(...newCache.jobs);
        }
        currentCache.jobs.push(...newCache.jobs);
        currentCache.hasMore = newCache.hasMore;
      },

      forceRefetch({currentArg, previousArg}) {
        if (!previousArg) return true;
        return currentArg?.search !== previousArg?.search;
      },
    }),
  }),
});

export const {useFetchJobsQuery, useLazyFetchJobsQuery} = jobApiSlice;
