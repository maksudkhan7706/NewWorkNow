import apiSlice from './api';

// Types for Dashboard data
export interface DashboardData {
  activeJobs: number;
  totalApplications: number;
  hiredWorkers: {
    activeShifts: number;
    inactiveShifts: number;
  };
}

// Types for Upcoming Shifts
export interface ShiftAssignee {
  _id: string;
  first_name: string;
  last_name: string;
}

export interface UpcomingShift {
  _id: string;
  jobId: {
    _id: string;
  };
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  status: string;
  assignees: ShiftAssignee[];
  shiftId: string;
}

export interface UpcomingShiftsResponse {
  upcomingShifts: UpcomingShift[];
  total: number;
  limit: number;
  page: number;
  totalPages: number;
}

// Inject endpoints
export const dashboardApiSlice = apiSlice.injectEndpoints({
  endpoints: builder => ({
    // ✅ Dashboard Summary
    fetchDashboard: builder.query<{ dashboardData: DashboardData }, void>({
      query: () => ({
        url: '/dashboard',
      }),
      transformResponse: (response: { data: DashboardData }) => {
        return {
          dashboardData: response.data,
        };
      },
    }),

    // ✅ Upcoming Shifts
    fetchUpcomingShifts: builder.query<
      { shifts: UpcomingShift[]; total: number; hasMore: boolean },
      { page: number; limit: number }
    >({
      query: ({ page, limit }) => ({
        url: '/dashboard/upcoming-shifts',
        params: { page, limit },
      }),
      transformResponse: (response: { data: UpcomingShiftsResponse }, _, arg) => {
        const { upcomingShifts, total } = response.data;
        const fetchedSoFar = arg.page * arg.limit;
        return {
          shifts: upcomingShifts,
          total,
          hasMore: fetchedSoFar < total,
        };
      },
      serializeQueryArgs: ({ endpointName, queryArgs }) =>
        `${endpointName}-${queryArgs.page}`,

      merge: (currentCache, newCache, { arg }) => {
        if (arg.page === 1) {
          currentCache.shifts = newCache.shifts;
        } else {
          currentCache.shifts.push(...newCache.shifts);
        }
        currentCache.hasMore = newCache.hasMore;
      },
    }),
  }),
});

export const {
  useFetchDashboardQuery,
  useLazyFetchDashboardQuery,
  useFetchUpcomingShiftsQuery,
  useLazyFetchUpcomingShiftsQuery,
} = dashboardApiSlice;
