// services/jobSeekers.service.ts
import apiSlice from './api';

export interface JobSeeker {
  seekerId: string;
  seekerName: string;
  seekerEmail: string;
  seekerPhone: number;
  seekerRole: string;
  jobId: string;
  jobTitle: string;
  jobDescription: string;
  jobStatus: string;
  jobRequiredSkills: string[];
  jobAmount: number;
  jobPaymentType: string;
  jobWorkLocation: string;
  jobIndustry: string;
  jobType: string;
  jobExperienceLevel: string;
  jobEducation: string;
  jobPositions: number;
  appliedAt: string;
  applicationStatus: string;
  applicationId: string;
  shiftId: string;
  shiftStartDate: string;
  shiftEndDate: string;
  shiftStartTime: string;
  shiftEndTime: string;
  shiftStatus: string;
}

export interface JobSeekersResponse {
  seekers: JobSeeker[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export const jobSeekersApiSlice = apiSlice.injectEndpoints({
  endpoints: builder => ({
    fetchJobSeekers: builder.query<
      { seekers: JobSeeker[]; hasMore: boolean },
      { page: number; limit: number }
    >({
      query: ({ page, limit }) => ({
        url: '/jobs/seekers-applied-and-assigned',
        params: { page, limit },
      }),

      transformResponse: (response: any, _, arg) => {
        const actualData = response?.data ? response.data : response;
        const { seekers = [], pagination = {} } = actualData || {};
        const fetchedSoFar = arg.page * arg.limit;

        return {
          seekers,
          hasMore: fetchedSoFar < (pagination.totalItems || 0),
        };
      },

      serializeQueryArgs: ({ endpointName, queryArgs }) =>
        `${endpointName}-${queryArgs.page}`,

      merge: (currentCache, newCache, { arg }) => {
        if (arg.page === 1) {
          currentCache.seekers = newCache.seekers;
        } else {
          currentCache.seekers.push(...newCache.seekers);
        }
        currentCache.hasMore = newCache.hasMore;
      },

      forceRefetch({ currentArg, previousArg }) {
        if (!previousArg) return true;
        return currentArg?.page !== previousArg?.page;
      },
    }),
  }),
});


export const { useFetchJobSeekersQuery, useLazyFetchJobSeekersQuery } =
  jobSeekersApiSlice;
