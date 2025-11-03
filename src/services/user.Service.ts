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
} = userApiSlice;
