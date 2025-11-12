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
  timeout: 30000, // 30 seconds timeout
});

// wrapper that logs the full URL and handles errors
const baseQuery = async (args: any, api: any, extraOptions: any) => {
  // args can be a string or an object with a `url` property
  const path = typeof args === 'string' ? args : args?.url ?? '';
  // if path is already absolute, use it; otherwise join with base
  const isAbsolute = /^https?:\/\//i.test(path);
  const base = API_BASE_URL.endsWith('/') ? API_BASE_URL.slice(0, -1) : API_BASE_URL;
  const trimmed = path.startsWith('/') ? path : `/${path}`;
  const fullUrl = isAbsolute ? path : `${base}${trimmed}`;

  // Extract method and payload
  const method = (args?.method || 'GET').toUpperCase();
  const payload = args?.body || args?.params || null;
  const headers = args?.headers || {};

  // Log full API call details
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`🌐 API Call: ${method} ${fullUrl}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📍 Full Path:', fullUrl);
  console.log('📦 Payload:', payload);
  console.log('🔑 Headers:', headers);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  const result = await rawBaseQuery(args, api, extraOptions);

  // Log response
  if (result.error) {
    // Log error response
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`❌ API Error: ${method} ${fullUrl}`);
    if ('status' in result.error) {
      const status = result.error.status;
      console.log('📊 Error Status:', status);
      console.log('📦 Error Data:', result.error.data);
      
      if (status === 'FETCH_ERROR') {
        // Network error
        console.log('🔴 Network Error: No internet connection');
        return {
          ...result,
          error: {
            ...result.error,
            data: {
              message: 'Network error. Please check your internet connection.',
            },
          },
        };
      }
    } else {
      console.log('📦 Error:', result.error);
    }
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  } else {
    // Log successful response
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`✅ API Success: ${method} ${fullUrl}`);
    console.log('📊 Response Data:', result.data);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  }

  return result;
};

const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: [],
  endpoints: builder => ({}),
});

export default apiSlice;
