const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const request = async (path, { method = 'GET', data, token } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = payload.message || 'Request failed';
    throw new Error(message);
  }

  return payload;
};

export const apiClient = {
  get: (path, token) => request(path, { method: 'GET', token }),
  post: (path, data, token) => request(path, { method: 'POST', data, token }),
  put: (path, data, token) => request(path, { method: 'PUT', data, token }),
  delete: (path, token) => request(path, { method: 'DELETE', token })
};
