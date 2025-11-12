// services/job.service.ts
import {
  Job,
  JobDetails,
  JobListingResponse,
  PostAJobPayload,
  UpdateAJobPayload,
  ActiveNonAssignedJobItem,
  JobStatus,
} from '@/types/job';
import apiSlice from './api';

export const jobApiSlice = apiSlice.injectEndpoints({
  endpoints: builder => ({
    fetchJobs: builder.query<
      {jobs: Job[]; hasMore: boolean},
      {page: number; limit: number; search?: string; status?: JobStatus}
    >({
      query: ({page, limit, search, status}) => {
        return {
          url: '/jobs',
          params: {
            page,
            limit,
            ...(search ? {searchText: search} : {}),
            ...(status ? {status} : {}),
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
        `${endpointName}-${queryArgs.search ?? ''}-${queryArgs.status ?? ''}-${queryArgs.page}`,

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
        return (
          currentArg?.search !== previousArg?.search ||
          currentArg?.status !== previousArg?.status
        );
      },
    }),

    getJobDetails: builder.query<JobDetails, string>({
      query: jobId => ({
        url: `/jobs/${jobId}`,
      }),
      transformResponse: (response: {data: JobDetails}) => response.data,
    }),

    createJob: builder.mutation<JobListingResponse, PostAJobPayload>({
      query: payload => ({
        url: '/jobs',
        method: 'POST',
        body: payload,
      }),
      transformResponse: (response: {data: JobListingResponse}) => response.data,
    }),

    updateJob: builder.mutation<Job, UpdateAJobPayload>({
      query: payload => {
        const {_id, ...updateData} = payload;
        return {
          url: `/jobs/${_id}`,
          method: 'PATCH',
          body: updateData,
        };
      },
      transformResponse: (response: {data: Job}) => response.data,
    }),

    updateJobStatus: builder.mutation<
      Job,
      {jobId: string; status: JobStatus}
    >({
      query: ({jobId, status}) => ({
        url: `/jobs/${jobId}/status`,
        method: 'PUT',
        body: {status},
      }),
      transformResponse: (response: {data: Job}) => response.data,
    }),

    closeJob: builder.mutation<Job, string>({
      query: jobId => ({
        url: `/jobs/${jobId}/status`,
        method: 'PUT',
        body: {status: JobStatus.CLOSED},
      }),
      transformResponse: (response: {data: Job}) => response.data,
    }),

    getActiveNonAssignedJobs: builder.query<ActiveNonAssignedJobItem[], void>(
      {
        query: () => ({
          url: '/jobs/active-job-listing',
        }),
        transformResponse: (response: {data: ActiveNonAssignedJobItem[]}) =>
          response.data,
      },
    ),

    getJobShifts: builder.query<any, void>({
      query: () => ({
        url: '/jobs/shifts',
      }),
      transformResponse: (response: {data: any}) => response.data,
    }),

    getMatchScore: builder.query<
      {percentage: number; breakdown: any},
      string
    >({
      query: jobId => ({
        url: `/matching/score/${jobId}`,
      }),
      transformResponse: (response: {data: {percentage: number; breakdown: any}}) =>
        response.data,
    }),
  }),
});

export const {
  useFetchJobsQuery,
  useLazyFetchJobsQuery,
  useGetJobDetailsQuery,
  useCreateJobMutation,
  useUpdateJobMutation,
  useUpdateJobStatusMutation,
  useCloseJobMutation,
  useGetActiveNonAssignedJobsQuery,
  useGetJobShiftsQuery,
  useGetMatchScoreQuery,
  useLazyGetMatchScoreQuery,
} = jobApiSlice;
