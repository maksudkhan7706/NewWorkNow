import apiSlice from './api';
import {Resume} from '@/types/resume';

export const resumeApiSlice = apiSlice.injectEndpoints({
  endpoints: builder => ({
    uploadResume: builder.mutation<
      Resume,
      {file: any; autoPopulate?: boolean}
    >({
      query: ({file, autoPopulate = true}) => {
        const formData = new FormData();
        formData.append('file', {
          uri: file.uri,
          type: file.type || 'application/pdf',
          name: file.name || 'resume.pdf',
        } as any);

        return {
          url: `/resume/upload?autoPopulate=${autoPopulate}`,
          method: 'POST',
          body: formData,
          formData: true,
        };
      },
      transformResponse: (response: {data: Resume}) => response.data,
    }),

    getMyResumes: builder.query<Resume[], void>({
      query: () => ({
        url: '/resume/my-resumes',
      }),
      transformResponse: (response: {data: Resume[]}) => response.data,
    }),

    getResume: builder.query<Resume, string>({
      query: resumeId => ({
        url: `/resume/${resumeId}`,
      }),
      transformResponse: (response: {data: Resume}) => response.data,
    }),

    deleteResume: builder.mutation<any, string>({
      query: resumeId => ({
        url: `/resume/${resumeId}`,
        method: 'DELETE',
      }),
      transformResponse: (response: {data: any}) => response.data,
    }),
  }),
});

export const {
  useUploadResumeMutation,
  useGetMyResumesQuery,
  useGetResumeQuery,
  useDeleteResumeMutation,
} = resumeApiSlice;

