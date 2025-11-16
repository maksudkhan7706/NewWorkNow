import apiSlice from './api';

export interface Notification {
  _id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  readAt?: string;
  jobId?: string;
  applicationId?: string;
  shiftId?: string;
  transactionId?: string;
  messageId?: string;
  invoiceId?: string;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationResponse {
  notifications: Notification[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  unreadCount: number;
}

export const notificationApiSlice = apiSlice.injectEndpoints({
  endpoints: builder => ({
    getNotifications: builder.query<
      NotificationResponse,
      {page?: number; limit?: number; unreadOnly?: boolean}
    >({
      query: ({page = 1, limit = 20, unreadOnly = false}) => ({
        url: `/notifications?page=${page}&limit=${limit}&unreadOnly=${unreadOnly}`,
      }),
      transformResponse: (response: {data: NotificationResponse}) => response.data,
    }),

    getUnreadCount: builder.query<{unreadCount: number}, void>({
      query: () => ({
        url: '/notifications/unread-count',
      }),
      transformResponse: (response: {data: {unreadCount: number}}) => response.data,
    }),

    markAsRead: builder.mutation<Notification, string>({
      query: notificationId => ({
        url: `/notifications/${notificationId}/read`,
        method: 'PATCH',
      }),
      transformResponse: (response: {data: Notification}) => response.data,
    }),

    markAllAsRead: builder.mutation<void, void>({
      query: () => ({
        url: '/notifications/read-all',
        method: 'PATCH',
      }),
    }),

    deleteNotification: builder.mutation<void, string>({
      query: notificationId => ({
        url: `/notifications/${notificationId}`,
        method: 'DELETE',
      }),
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
  useDeleteNotificationMutation,
} = notificationApiSlice;

