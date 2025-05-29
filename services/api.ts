import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: "http://13.60.44.225:6666",
    prepareHeaders: (headers, { getState }: any) => {
      // Set the Content-Type to application/json
      headers.set("Content-Type", "application/json");

      // Uncomment and use this if you need to set an authorization token dynamically
      // const token: string = getState().user.token;
      // if (token) headers.set("authorization", `Bearer ${token}`);

      return headers;
    },
  }),
  tagTypes: [],
  endpoints: (builder) => ({}),
});

export default apiSlice;
