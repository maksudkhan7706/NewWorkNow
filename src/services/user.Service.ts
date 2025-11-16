import {Platform} from 'react-native';
import apiSlice from './api';

export const userApiSlice = apiSlice.injectEndpoints({
  endpoints: builder => ({
    login: builder.mutation({
      query: ({body}) => {
        console.log('login body =====>>>>>>',body);
        const url = '/auth/login';
        return {
          url,
          method: 'POST',
          body,
        };
      },
    }),
    registerUser: builder.mutation({
      query: ({body}) => {
        const url = '/auth/signup';
        return {
          url,
          method: 'POST',
          body,
        };
      },
    }),
    loginWithOtp: builder.mutation({
      query: ({email}) => {
        const url = '/auth/login-with-otp';
        return {
          url,
          method: 'POST',
          body: {email},
        };
      },
    }),
    verifyOtp: builder.mutation({
      query: ({email, otp}) => {
        const url = '/auth/verify-otp';
        return {
          url,
          method: 'POST',
          body: {email, otp},
        };
      },
    }),
    forgotPassword: builder.mutation({
      query: ({email}) => {
        const url = '/auth/forgot-password';
        return {
          url,
          method: 'POST',
          body: {email},
        };
      },
    }),
    loginWithGoogle: builder.mutation({
      query: ({code, role}) => {
        const platform = Platform.OS === 'web' ? 'web' : 'native'; // ✅ platform detection
        console.log({code, role, platform}, 'payload');
        return {
          url: '/auth/login-with-google',
          method: 'POST',
          body: {code, role, platform}, // ✅ automatically included
        };
      },
    }),
    updateProfile: builder.mutation<
      any,
      {
        first_name?: string;
        last_name?: string;
        email?: string;
        phone_number?: number;
        location?: string;
        skills?: string[];
        education?: string;
        experience?: number;
      }
    >({
      query: (body) => ({
        url: '/users/profile',
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: {data: any}) => response.data,
    }),
    getProfile: builder.query<any, void>({
      query: () => ({
        url: '/users/profile',
      }),
      transformResponse: (response: {data: any}) => response.data,
    }),
  }),

  overrideExisting: true,
});

export const {
  useLoginMutation,
  useRegisterUserMutation,
  useLoginWithOtpMutation,
  useVerifyOtpMutation,
  useForgotPasswordMutation,
  useLoginWithGoogleMutation,
  useUpdateProfileMutation,
  useGetProfileQuery,
} = userApiSlice;
