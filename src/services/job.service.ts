// services/job.service.ts
import {Job, JobListingResponse} from '@/types/job';
import apiSlice from './api';

// Define Job Creation Payload type
export type JobCreatePayload = {
  jobTitle: string;
  jobType: string;
  industry: string;
  shiftDuration: string;
  shiftStartsAt: string;
  shiftEndsAt: string;
  workLocation: string;
  description: string;
  amount: number;
  positions: number;
  paymentType: string;
  preferredShift: string;
  matchScore: number;
  enableSmartRecommendations: boolean;
  autoShortlistCandidates: boolean;
  experienceLevel: string;
  education: string;
  requiredSkills: string[];
  saveStatus: string;
};

export const jobApiSlice = apiSlice.injectEndpoints({
  endpoints: builder => ({
    fetchJobs: builder.query<
      {jobs: Job[]; hasMore: boolean},
      {page: number; limit: number; search?: string}
    >({
      query: ({page, limit, search}) => {
        console.log('Fetching jobs with:', {page, limit, search});
        return {
          url: '/jobs', // ✅ correct endpoint
          params: {
            page,
            limit,
            ...(search ? {search} : {}), // agar search empty hai to skip karega
          },
        };
      },

      transformResponse: (response: {data: JobListingResponse}, _, arg) => {
        const {data} = response;
        const {jobs, total} = data;
        const fetchedSoFar = arg.page * arg.limit;

        return {
          jobs,
          hasMore: fetchedSoFar < total,
        };
      },

      serializeQueryArgs: ({endpointName, queryArgs}) =>
        `${endpointName}-${queryArgs.search ?? ''}-${queryArgs.page}`,

      merge: (currentCache, newCache, {arg}) => {
        if (arg.page === 1) {
          currentCache.jobs = newCache.jobs;
        } else {
          currentCache.jobs.push(...newCache.jobs);
        }
        currentCache.hasMore = newCache.hasMore;
      },

      forceRefetch({currentArg, previousArg}) {
        if (!previousArg) return true;
        return currentArg?.search !== previousArg?.search;
      },
    }),

    // ✅ Job Creation Mutation
    createJob: builder.mutation<any, JobCreatePayload>({
      query: payload => ({
        url: '/jobs',
        method: 'POST',
        body: payload,
      }),
    }),
  }),
});

export const {useFetchJobsQuery, useLazyFetchJobsQuery, useCreateJobMutation} =
  jobApiSlice;
