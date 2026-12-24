import axiosClient from '../../../api/axiosClient';

export const chatApi = {
  startOrGetConversation: async (payload) => {
    const res = await axiosClient.post('/chats/conversations', payload);
    return res.data.data;
  },

  getMyConversations: async () => {
    const res = await axiosClient.get('/chats/conversations');
    return res.data.data || [];
  },

  getMessages: async (conversationId, page = 0, size = 30) => {
    const res = await axiosClient.get(`/chats/conversations/${conversationId}/messages`, {
      params: { page, size },
    });
    return res.data.data;
  },

  sendMessage: async (payload) => {
    const res = await axiosClient.post('/chats/messages', payload);
    return res.data.data;
  },

  uploadAttachment: async (conversationId, file, onUploadProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await axiosClient.post(
      `/chats/conversations/${conversationId}/attachments`,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress,
      }
    );
    return res.data.data;
  },

  downloadAttachment: async (attachmentId, signal) => {
    const res = await axiosClient.get(`/chats/attachments/${attachmentId}/download`, {
      responseType: 'blob',
      signal,
    });
    return res.data;
  },

  markConversationRead: async (conversationId) => {
    const res = await axiosClient.patch(`/chats/conversations/${conversationId}/read`);
    return res.data;
  },

  sendCustomOffer: async (payload) => {
    const res = await axiosClient.post('/chats/custom-offers', payload);
    return res.data.data;
  },

  acceptCustomOffer: async (offerId) => {
    const res = await axiosClient.post(`/chats/custom-offers/${offerId}/accept`);
    return res.data.data;
  },

  declineCustomOffer: async (offerId) => {
    const res = await axiosClient.post(`/chats/custom-offers/${offerId}/decline`);
    return res.data.data;
  },
};