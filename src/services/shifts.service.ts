// services/shift.service.ts
import { Shift, ShiftListingResponse } from '@/types/shifts';
import apiSlice from './api';

export const shiftApiSlice = apiSlice.injectEndpoints({
  endpoints: builder => ({
    fetchShifts: builder.query<
      {shifts: Shift[]; hasMore: boolean},
      {page: number; limit: number}
    >({
      query: ({page, limit}) => {
        console.log('Fetching shifts with:', {page, limit});
        return {
          url: '/shifts/listing',
          params: {page, limit},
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
        `${endpointName}-${queryArgs.page}`,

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
        return currentArg?.page !== previousArg?.page;
      },
    }),
  }),
});

export const {useFetchShiftsQuery, useLazyFetchShiftsQuery} = shiftApiSlice;
