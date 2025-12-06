import { apiClient } from './client';

export const characterApi = {
  list: (token) => apiClient.get('/characters', token),
  create: (payload, token) => apiClient.post('/characters', payload, token),
  update: (id, payload, token) => apiClient.put(`/characters/${id}`, payload, token),
  remove: (id, token) => apiClient.delete(`/characters/${id}`, token),
  chat: (id, payload, token) => apiClient.post(`/characters/${id}/chat`, payload, token)
};
