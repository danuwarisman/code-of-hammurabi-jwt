import { apiFetch } from './client.js';

export const authApi = {
  register(data) {
    return apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  login(data) {
    return apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  me() {
    return apiFetch('/auth/me');
  },
};
