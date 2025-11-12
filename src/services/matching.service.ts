import apiSlice from './api';
import {MatchScore, RecommendedJob} from '@/types/matching';

export const matchingApiSlice = apiSlice.injectEndpoints({
  endpoints: builder => ({
    getMatchScore: builder.query<MatchScore, string>({
      query: jobId => ({
        url: `/matching/score/${jobId}`,
      }),
      transformResponse: (response: {data: MatchScore}) => response.data,
    }),

    getRecommendedJobs: builder.query<RecommendedJob[], number | undefined>({
      query: limit => ({
        url: '/matching/recommended-jobs',
        params: limit ? {limit} : {},
      }),
      transformResponse: (response: {data: RecommendedJob[]}) => response.data,
    }),
  }),
});

export const {
  useGetMatchScoreQuery,
  useLazyGetMatchScoreQuery,
  useGetRecommendedJobsQuery,
  useLazyGetRecommendedJobsQuery,
} = matchingApiSlice;

