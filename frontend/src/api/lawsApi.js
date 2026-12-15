import { apiFetch } from './client.js';

const LAWS_BASE_URL = '/laws';

export const lawsApi = {
  getAll() {
    return apiFetch(LAWS_BASE_URL);
  },

  getOne(id) {
    return apiFetch(`${LAWS_BASE_URL}/${id}`);
  },

  create(lawData) {
    return apiFetch(LAWS_BASE_URL, {
      method: 'POST',
      body: JSON.stringify(lawData),
    });
  },

  update(id, updateData) {
    return apiFetch(`${LAWS_BASE_URL}/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updateData),
    });
  },

  remove(id) {
    return apiFetch(`${LAWS_BASE_URL}/${id}`, {
      method: 'DELETE',
    });
  },
};
