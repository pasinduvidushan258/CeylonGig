import axiosClient from '../../../api/axiosClient';

export const authApi = {
  // Authentication (Public)
  register: (data) => axiosClient.post('/auth/register', data),
  verifyOtp: (data) => axiosClient.post('/auth/verify-otp', data),
  resendOtp: (data) => axiosClient.post('/auth/resend-otp', data),
  login: (data) => axiosClient.post('/auth/login', data),
  refresh: (refreshToken) => axiosClient.post('/auth/refresh', { refreshToken }),
  logout: (refreshToken) => axiosClient.post('/auth/logout', { refreshToken }),
  forgotPassword: (email) => axiosClient.post('/auth/forgot-password', { email }),
  resetPassword: (data) => axiosClient.post('/auth/reset-password', data),

  // User Management (Protected)
  getProfile: () => axiosClient.get('/users/me'),
  updateProfile: (data) => axiosClient.put('/users/me', data),
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return axiosClient.post('/users/me/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  changePassword: (data) => axiosClient.put('/users/change-password', data),
  becomeSeller: () => axiosClient.post('/users/become-seller'),

  // Public Profiles (Public)
  getPublicProfile: (userId) => axiosClient.get(`/users/${userId}`),
  getUsersBatch: (userIds) => axiosClient.post('/users/batch', { userIds }),
};
