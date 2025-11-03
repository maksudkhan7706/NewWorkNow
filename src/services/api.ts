import {API_BASE_URL} from '@/constants';
import {RootState} from '@/store/store';
import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: (headers, {getState}) => {
    const state = getState() as RootState;
    const token = state.user.token;

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    headers.set('Content-Type', 'application/json');
    return headers;
  },
});

// wrapper that logs the full URL before delegating to fetchBaseQuery
const baseQuery = async (args: any, api: any, extraOptions: any) => {
  // args can be a string or an object with a `url` property
  const path = typeof args === 'string' ? args : args?.url ?? '';
  // if path is already absolute, use it; otherwise join with base
  const isAbsolute = /^https?:\/\//i.test(path);
  const base = API_BASE_URL.endsWith('/') ? API_BASE_URL.slice(0, -1) : API_BASE_URL;
  const trimmed = path.startsWith('/') ? path : `/${path}`;
  const fullUrl = isAbsolute ? path : `${base}${trimmed}`;

  // log the full URL
  console.log('[api] request to:', fullUrl);

  return rawBaseQuery(args, api, extraOptions);
};

const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: [],
  endpoints: builder => ({}),
});

export default apiSlice;
