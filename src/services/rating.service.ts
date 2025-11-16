import apiSlice from './api';

export interface Rating {
  _id: string;
  ratingId: string;
  ratedBy: string;
  ratedUser?: string;
  jobId?: string;
  shiftId?: string;
  applicationId?: string;
  ratingType: 'USER_TO_USER' | 'USER_TO_JOB' | 'JOB_TO_USER';
  rating: number; // 1-5
  review?: string;
  tags?: string[];
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RatingStats {
  averageRating: number;
  totalReviews: number;
  ratingBreakdown: {
    five: number;
    four: number;
    three: number;
    two: number;
    one: number;
  };
}

export interface UserRatingResponse {
  user: {
    _id: string;
    first_name: string;
    last_name: string;
    role: string;
    profilePicture?: string;
  };
  stats: RatingStats;
}

export interface CreateRatingPayload {
  ratedUserId?: string;
  jobId?: string;
  shiftId?: string;
  applicationId?: string;
  ratingType: 'USER_TO_USER' | 'USER_TO_JOB' | 'JOB_TO_USER';
  rating: number;
  review?: string;
  tags?: string[];
  isPublic?: boolean;
  privateNote?: string;
}

export const ratingApiSlice = apiSlice.injectEndpoints({
  endpoints: builder => ({
    getUserRating: builder.query<UserRatingResponse, string>({
      query: userId => ({
        url: `ratings/user/${userId}`,
      }),
      transformResponse: (response: {data: UserRatingResponse}) => response.data,
    }),
    createRating: builder.mutation<Rating, CreateRatingPayload>({
      query: body => ({
        url: 'ratings',
        method: 'POST',
        body,
      }),
      transformResponse: (response: {data: Rating}) => response.data,
    }),
    updateRating: builder.mutation<Rating, {ratingId: string; body: Partial<CreateRatingPayload>}>({
      query: ({ratingId, body}) => ({
        url: `ratings/${ratingId}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: {data: Rating}) => response.data,
    }),
  }),
});

export const {
  useGetUserRatingQuery,
  useCreateRatingMutation,
  useUpdateRatingMutation,
} = ratingApiSlice;

