import apiSlice from "./api";

export const userApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: ({ body }) => {
        const url = "/auth/login";
        return {
          url,
          method: "POST",
          body,
        };
      },
    }),
    registerUser: builder.mutation({
      query: ({ body }) => {
        const url = "/auth/signup";
        return {
          url,
          method: "POST",
          body,
        };
      },
    }),
    loginWithOtp: builder.mutation({
      query: ({ email }) => {
        const url = "/login-with-otp";
        return {
          url,
          method: "POST",
          body: { email },
        };
      },
    }),
    verifyOtp: builder.mutation({
      query: ({ email, otp }) => {
        const url = "/auth/verify-otp";
        return {
          url,
          method: "POST",
          body: { email, otp },
        };
      },
    }),
    forgotPassword: builder.mutation({
      query: ({ email }) => {
        const url = "/auth/forgot-password";
        return {
          url,
          method: "POST",
          body: { email },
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
} = userApiSlice;
