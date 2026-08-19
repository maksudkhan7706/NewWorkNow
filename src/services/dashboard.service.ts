import apiSlice from './api';
import {
  DashboardStatsResponse,
  DashboardUpcomingShiftsResponse,
  DashboardUpcomingShiftsItem,
  SeekerDashboardStatsResponse,
  RecommendedGigsResponse,
  RecommendedGig,
  SeekerApplicationsResponse,
  SeekerEarningsResponse,
} from '@/types/dashboard';

// Inject endpoints
export const dashboardApiSlice = apiSlice.injectEndpoints({
  endpoints: builder => ({
    // Lister Dashboard Summary
    fetchDashboard: builder.query<DashboardStatsResponse, void>({
      query: () => ({
        url: '/dashboard',
      }),
      transformResponse: (response: {data: DashboardStatsResponse}) =>
        response.data,
    }),

    // Lister Upcoming Shifts
    fetchUpcomingShifts: builder.query<
      {shifts: DashboardUpcomingShiftsItem[]; total: number; hasMore: boolean},
      {page: number; limit: number; search?: string}
    >({
      query: ({page, limit, search}) => ({
        url: '/dashboard/upcoming-shifts',
        params: {page, limit, ...(search ? {searchText: search} : {})},
      }),
      transformResponse: (
        response: {data: DashboardUpcomingShiftsResponse},
        _,
        arg,
      ) => {
        const {upcomingShifts, total} = response.data;
        const fetchedSoFar = arg.page * arg.limit;
        return {
          shifts: upcomingShifts,
          total,
          hasMore: fetchedSoFar < total,
        };
      },
      serializeQueryArgs: ({endpointName, queryArgs}) =>
        `${endpointName}-${queryArgs.search ?? ''}-${queryArgs.page}`,

      merge: (currentCache, newCache, {arg}) => {
        if (arg.page === 1) {
          currentCache.shifts = newCache.shifts;
        } else {
          currentCache.shifts.push(...newCache.shifts);
        }
        currentCache.hasMore = newCache.hasMore;
      },
    }),

    // Seeker Dashboard Stats
    getSeekerDashboardStats: builder.query<SeekerDashboardStatsResponse, void>(
      {
        query: () => ({
          url: '/dashboard/seeker',
        }),
        transformResponse: (response: {data: SeekerDashboardStatsResponse}) =>
          response.data,
      },
    ),

    // Seeker Recommended Gigs
    getSeekerRecommendedGigs: builder.query<
      {gigs: RecommendedGig[]; hasMore: boolean},
      {page: number; limit: number; search?: string; timeframe?: string}
    >({
      query: ({page, limit, search, timeframe}) => ({
        url: '/dashboard/seeker/recommended-gigs',
        params: {
          page,
          limit,
          ...(search ? {searchText: search} : {}),
          ...(timeframe ? {timeframe} : {}),
        },
      }),
      transformResponse: (response: {data: RecommendedGigsResponse}, _, arg) => {
        const {recommendedGigs, total} = response.data;
        const fetchedSoFar = arg.page * arg.limit;
        return {
          gigs: recommendedGigs,
          hasMore: fetchedSoFar < total,
        };
      },
      serializeQueryArgs: ({endpointName, queryArgs}) =>
        `${endpointName}-${queryArgs.search ?? ''}-${queryArgs.timeframe ?? ''}-${queryArgs.page}`,

      merge: (currentCache, newCache, {arg}) => {
        if (arg.page === 1) {
          currentCache.gigs = newCache.gigs;
        } else {
          currentCache.gigs.push(...newCache.gigs);
        }
        currentCache.hasMore = newCache.hasMore;
      },
    }),

    // Seeker Applications
    getSeekerApplications: builder.query<
      {applications: SeekerApplicationsResponse['applications']; hasMore: boolean},
      {page: number; limit: number; status?: string}
    >({
      query: ({page, limit, status}) => ({
        url: '/dashboard/seeker/applications',
        params: {page, limit, ...(status ? {status} : {})},
      }),
      transformResponse: (response: {data: SeekerApplicationsResponse}, _, arg) => {
        const {applications, total} = response.data;
        const fetchedSoFar = arg.page * arg.limit;
        // Transform backend response to match mobile app structure
        const transformedApplications = applications.map((app: any) => ({
          _id: app.id || app._id,
          jobId: app.job
            ? {
                _id: app.job.id || app.job._id,
                jobTitle: app.job.title || app.job.jobTitle,
                jobWorkLocation: app.job.location || app.job.workLocation || app.job.jobWorkLocation,
                jobAmount: app.job.amount || app.job.jobAmount,
                jobPaymentType: app.job.paymentType || app.job.jobPaymentType || 'hour',
              }
            : app.jobId, // Fallback to original if structure is different
          status: app.applicationStatus || app.status,
          appliedAt: app.appliedAt || app.createdAt,
          coverLetter: app.coverLetter,
        }));
        return {
          applications: transformedApplications,
          hasMore: fetchedSoFar < total,
        };
      },
      serializeQueryArgs: ({endpointName, queryArgs}) =>
        `${endpointName}-${queryArgs.status ?? ''}-${queryArgs.page}`,

      merge: (currentCache, newCache, {arg}) => {
        if (arg.page === 1) {
          currentCache.applications = newCache.applications;
        } else {
          currentCache.applications.push(...newCache.applications);
        }
        currentCache.hasMore = newCache.hasMore;
      },
    }),

    // Seeker Earnings
    getSeekerEarnings: builder.query<
      {earnings: SeekerEarningsResponse['earnings']; hasMore: boolean},
      {page: number; limit: number}
    >({
      query: ({page, limit}) => ({
        url: '/dashboard/seeker/earnings',
        params: {page, limit},
      }),
      transformResponse: (response: {data: SeekerEarningsResponse}, _, arg) => {
        const {earnings, total} = response.data;
        const fetchedSoFar = arg.page * arg.limit;
        return {
          earnings,
          hasMore: fetchedSoFar < total,
        };
      },
      serializeQueryArgs: ({endpointName, queryArgs}) =>
        `${endpointName}-${queryArgs.page}`,

      merge: (currentCache, newCache, {arg}) => {
        if (arg.page === 1) {
          currentCache.earnings = newCache.earnings;
        } else {
          currentCache.earnings.push(...newCache.earnings);
        }
        currentCache.hasMore = newCache.hasMore;
      },
    }),

    // Seeker Active Jobs
    getSeekerActiveJobs: builder.query<
      {gigs: RecommendedGig[]; hasMore: boolean},
      {page: number; limit: number; search?: string}
    >({
      query: ({page, limit, search}) => ({
        url: '/dashboard/seeker/active-jobs',
        params: {page, limit, ...(search ? {searchText: search} : {})},
      }),
      transformResponse: (response: {data: RecommendedGigsResponse}, _, arg) => {
        const {recommendedGigs, total} = response.data;
        const fetchedSoFar = arg.page * arg.limit;
        return {
          gigs: recommendedGigs,
          hasMore: fetchedSoFar < total,
        };
      },
      serializeQueryArgs: ({endpointName, queryArgs}) =>
        `${endpointName}-${queryArgs.search ?? ''}-${queryArgs.page}`,

      merge: (currentCache, newCache, {arg}) => {
        if (arg.page === 1) {
          currentCache.gigs = newCache.gigs;
        } else {
          currentCache.gigs.push(...newCache.gigs);
        }
        currentCache.hasMore = newCache.hasMore;
      },
    }),

    // Seeker Profile Updates
    updateSeekerWorkExperience: builder.mutation<
      {experience: number},
      number
    >({
      query: experience => ({
        url: '/dashboard/seeker/profile/work-experience',
        method: 'PATCH',
        body: {experience},
      }),
      transformResponse: (response: {data: {experience: number}}) =>
        response.data,
    }),

    updateSeekerAvailability: builder.mutation<any, string[]>({
      query: skills => ({
        url: '/dashboard/seeker/profile/availability',
        method: 'PATCH',
        body: {skills},
      }),
      transformResponse: (response: {data: any}) => response.data,
    }),

    updateSeekerWorkLocation: builder.mutation<any, string>({
      query: location => ({
        url: '/dashboard/seeker/profile/work-location',
        method: 'PATCH',
        body: {location},
      }),
      transformResponse: (response: {data: any}) => response.data,
    }),

    updateSeekerIdentity: builder.mutation<any, string>({
      query: identityDocument => ({
        url: '/dashboard/seeker/profile/identity',
        method: 'PATCH',
        body: {identityDocument},
      }),
      transformResponse: (response: {data: any}) => response.data,
    }),

    updateSeekerEducation: builder.mutation<any, string>({
      query: education => ({
        url: '/dashboard/seeker/profile/education',
        method: 'PATCH',
        body: {education},
      }),
      transformResponse: (response: {data: any}) => response.data,
    }),
  }),
});

export const {
  useFetchDashboardQuery,
  useLazyFetchDashboardQuery,
  useFetchUpcomingShiftsQuery,
  useLazyFetchUpcomingShiftsQuery,
  useGetSeekerDashboardStatsQuery,
  useGetSeekerRecommendedGigsQuery,
  useGetSeekerApplicationsQuery,
  useGetSeekerEarningsQuery,
  useGetSeekerActiveJobsQuery,
  useUpdateSeekerWorkExperienceMutation,
  useUpdateSeekerAvailabilityMutation,
  useUpdateSeekerWorkLocationMutation,
  useUpdateSeekerIdentityMutation,
  useUpdateSeekerEducationMutation,
} = dashboardApiSlice;
