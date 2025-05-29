import apiSlice from "./api";

export const userApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: ({ body }) => ({
        url: "/auth/login",
        method: "POST",
        body,
      }),
    }),
    registerUser: builder.mutation({
      query: ({ body }) => ({
        url: "/auth/signup",
        method: "POST",
        body,
      }),
    }),
    loginWithOtp: builder.mutation({
      query: ({ email }) => ({
        url: "/auth/login-with-otp",
        method: "POST",
        body: { email },
      }),
    }),
    verifyOtp: builder.mutation({
      query: ({ email, otp }) => ({
        url: "/auth/verify-otp",
        method: "POST",
        body: { email, otp },
      }),
    }),
  }),

  overrideExisting: true, //This line is added because this is giving some kind of override or method already exists issue
});

export const {
  useLoginMutation,
  useRegisterUserMutation,
  useLoginWithOtpMutation,
  useVerifyOtpMutation,
} = userApiSlice;
