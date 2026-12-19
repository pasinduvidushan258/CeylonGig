import axiosClient from '../../../api/axiosClient';

export const notificationApi = {
  getMyNotifications: async (page = 0, size = 20) => {
    const res = await axiosClient.get('/notifications', { params: { page, size } });
    return res.data.data;
  },

  getUnreadCount: async () => {
    const res = await axiosClient.get('/notifications/unread-count');
    return res.data.data ?? 0;
  },

  markAsRead: async (notificationId) => {
    const res = await axiosClient.patch(`/notifications/${notificationId}/read`);
    return res.data;
  },

  markAllAsRead: async () => {
    const res = await axiosClient.patch('/notifications/read-all');
    return res.data;
  },
};