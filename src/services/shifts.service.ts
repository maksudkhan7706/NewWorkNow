// services/shift.service.ts
import {
  Shift,
  ShiftDetails,
  ShiftListingResponse,
  CreateShiftPayload,
  UpdateShiftPayload,
  ShiftAssignment,
  SeekerShiftsResponse,
  SeekerShiftItem,
} from '@/types/shifts';
import apiSlice from './api';

export const shiftApiSlice = apiSlice.injectEndpoints({
  endpoints: builder => ({
    fetchShifts: builder.query<
      {shifts: Shift[]; hasMore: boolean},
      {page: number; limit: number; search?: string; jobId?: string}
    >({
      query: ({page, limit, search, jobId}) => {
        return {
          url: '/shifts',
          params: {
            page,
            limit,
            ...(search ? {searchText: search} : {}),
            ...(jobId ? {jobId} : {}),
          },
        };
      },

      transformResponse: (
        response: {data: ShiftListingResponse},
        _,
        arg,
      ) => {
        const {shifts, total} = response.data;
        const fetchedSoFar = arg.page * arg.limit;
        return {
          shifts,
          hasMore: fetchedSoFar < total,
        };
      },

      serializeQueryArgs: ({endpointName, queryArgs}) =>
        `${endpointName}-${queryArgs.search ?? ''}-${queryArgs.jobId ?? ''}-${queryArgs.page}`,

      merge: (currentCache, newCache, {arg}) => {
        if (arg.page === 1) {
          currentCache.shifts = newCache.shifts;
        } else {
          currentCache.shifts.push(...newCache.shifts);
        }
        currentCache.hasMore = newCache.hasMore;
      },

      forceRefetch({currentArg, previousArg}) {
        if (!previousArg) return true;
        return (
          currentArg?.search !== previousArg?.search ||
          currentArg?.jobId !== previousArg?.jobId
        );
      },
    }),

    getShiftDetails: builder.query<ShiftDetails, string>({
      query: shiftId => ({
        url: `/shifts/${shiftId}`,
      }),
      transformResponse: (response: {data: ShiftDetails}) => response.data,
    }),

    createShift: builder.mutation<ShiftListingResponse, CreateShiftPayload>({
      query: payload => ({
        url: '/shifts',
        method: 'POST',
        body: payload,
      }),
      transformResponse: (response: {data: ShiftListingResponse}) =>
        response.data,
    }),

    updateShift: builder.mutation<
      ShiftDetails,
      {shiftId: string; payload: UpdateShiftPayload}
    >({
      query: ({shiftId, payload}) => ({
        url: `/shifts/${shiftId}`,
        method: 'PATCH',
        body: payload,
      }),
      transformResponse: (response: {data: ShiftDetails}) => response.data,
    }),

    getShiftAssignments: builder.query<ShiftAssignment[], string>({
      query: shiftId => ({
        url: `/shifts/${shiftId}/assignments`,
      }),
      transformResponse: (response: {data: ShiftAssignment[]}) => response.data,
    }),

    assignWorkersToShift: builder.mutation<
      ShiftDetails,
      {shiftId: string; assigneeIds: string[]}
    >({
      query: ({shiftId, assigneeIds}) => ({
        url: `/shifts/${shiftId}/assign`,
        method: 'POST',
        body: {assigneeIds},
      }),
      transformResponse: (response: {data: ShiftDetails}) => response.data,
    }),

    unassignWorkersFromShift: builder.mutation<
      ShiftDetails,
      {shiftId: string; assigneeIds: string[]}
    >({
      query: ({shiftId, assigneeIds}) => ({
        url: `/shifts/${shiftId}/unassign`,
        method: 'POST',
        body: {assigneeIds},
      }),
      transformResponse: (response: {data: ShiftDetails}) => response.data,
    }),

    // Seeker Shift Operations
    getSeekerShifts: builder.query<
      {shifts: SeekerShiftItem[]; hasMore: boolean},
      {
        status: 'upcoming' | 'applied' | 'shortlisted' | 'completed';
        page?: number;
        limit?: number;
      }
    >({
      query: ({status, page = 1, limit = 10}) => ({
        url: '/shifts/seeker',
        params: {status, page, limit},
      }),
      transformResponse: (response: {data: SeekerShiftsResponse}, _, arg) => {
        const {shifts, total} = response.data;
        const fetchedSoFar = (arg.page || 1) * (arg.limit || 10);
        return {
          shifts,
          hasMore: fetchedSoFar < total,
        };
      },
    }),

    getSeekerShiftDetails: builder.query<ShiftDetails, string>({
      query: shiftId => ({
        url: `/shifts/seeker/${shiftId}`,
      }),
      transformResponse: (response: {data: ShiftDetails}) => response.data,
    }),

    cancelSeekerShift: builder.mutation<any, string>({
      query: shiftId => ({
        url: `/shifts/seeker/${shiftId}/cancel`,
        method: 'POST',
      }),
      transformResponse: (response: {data: any}) => response.data,
    }),

    getSeekerShiftEmployerContact: builder.query<any, string>({
      query: shiftId => ({
        url: `/shifts/seeker/${shiftId}/employer-contact`,
      }),
      transformResponse: (response: {data: any}) => response.data,
    }),
  }),
});

export const {
  useFetchShiftsQuery,
  useLazyFetchShiftsQuery,
  useGetShiftDetailsQuery,
  useCreateShiftMutation,
  useUpdateShiftMutation,
  useGetShiftAssignmentsQuery,
  useAssignWorkersToShiftMutation,
  useUnassignWorkersFromShiftMutation,
  useGetSeekerShiftsQuery,
  useGetSeekerShiftDetailsQuery,
  useCancelSeekerShiftMutation,
  useGetSeekerShiftEmployerContactQuery,
} = shiftApiSlice;
