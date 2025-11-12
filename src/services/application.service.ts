import apiSlice from './api';
import {
  Application,
  ApplicationDetail,
  ApplicationListingResponse,
  ApplicationStatus,
} from '@/types/application';

// services/application.service.ts
export const applicationApiSlice = apiSlice.injectEndpoints({
  endpoints: builder => ({
    fetchApplications: builder.query<
      {applications: Application[]; hasMore: boolean},
      {
        page: number;
        limit: number;
        search?: string;
        status?: string;
        view?: 'list' | 'grouped' | 'unassigned' | 'assigned';
        seekerName?: string;
        jobId?: string;
      }
    >({
      query: ({page, limit, search, status, view, seekerName, jobId}) => {
        return {
          url: '/jobs/applications',
          params: {
            page,
            limit,
            ...(search ? {searchText: search} : {}),
            ...(status ? {status} : {}),
            ...(view ? {view} : {}),
            ...(seekerName ? {seekerName} : {}),
            ...(jobId ? {jobId} : {}),
          },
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
        `${endpointName}-${queryArgs.search ?? ''}-${queryArgs.status ?? ''}-${queryArgs.view ?? ''}-${queryArgs.page}`,

      merge: (currentCache, newCache, {arg}) => {
        if (arg.page === 1) {
          currentCache.applications = newCache.applications;
        } else {
          currentCache.applications.push(...newCache.applications);
        }
        currentCache.hasMore = newCache.hasMore;
      },

      forceRefetch({currentArg, previousArg}) {
        if (!previousArg) return true;
        return (
          currentArg?.search !== previousArg?.search ||
          currentArg?.status !== previousArg?.status ||
          currentArg?.view !== previousArg?.view
        );
      },
    }),

    getApplicationDetails: builder.query<ApplicationDetail, string>({
      query: applicationId => ({
        url: `/jobs/applications/${applicationId}`,
      }),
      transformResponse: (response: {data: ApplicationDetail}) => response.data,
    }),

    approveApplication: builder.mutation<any, string>({
      query: applicationId => ({
        url: `/jobs/applications/${applicationId}/approve`,
        method: 'POST',
      }),
      transformResponse: (response: {data: any}) => response.data,
    }),

    rejectApplication: builder.mutation<any, string>({
      query: applicationId => ({
        url: `/jobs/applications/${applicationId}/reject`,
        method: 'POST',
      }),
      transformResponse: (response: {data: any}) => response.data,
    }),

    hireApplication: builder.mutation<any, string>({
      query: applicationId => ({
        url: `/jobs/applications/${applicationId}/hire`,
        method: 'POST',
      }),
      transformResponse: (response: {data: any}) => response.data,
    }),

    updateApplication: builder.mutation<
      any,
      {applicationId: string; shiftId?: string}
    >({
      query: ({applicationId, shiftId}) => ({
        url: `/jobs/applications/${applicationId}`,
        method: 'PATCH',
        body: {shiftId},
      }),
      transformResponse: (response: {data: any}) => response.data,
    }),

    // Seeker Application Operations
    applyForJob: builder.mutation<any, string>({
      query: jobId => ({
        url: `/jobs/apply/${jobId}`,
        method: 'POST',
      }),
      transformResponse: (response: {data: any}) => response.data,
    }),

    withdrawApplication: builder.mutation<any, string>({
      query: applicationId => ({
        url: `/jobs/applications/${applicationId}/withdraw`,
        method: 'POST',
      }),
      transformResponse: (response: {data: any}) => response.data,
    }),
  }),
});

export const {
  useFetchApplicationsQuery,
  useLazyFetchApplicationsQuery,
  useGetApplicationDetailsQuery,
  useApproveApplicationMutation,
  useRejectApplicationMutation,
  useHireApplicationMutation,
  useUpdateApplicationMutation,
  useApplyForJobMutation,
  useWithdrawApplicationMutation,
} = applicationApiSlice;
