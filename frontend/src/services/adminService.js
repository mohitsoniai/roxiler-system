import api from './api';

const cleanParams = (params = {}) => {
  const cleaned = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) {
      cleaned[key] = value;
    }
  });
  return cleaned;
};

export const getStats = async () => {
  const { data } = await api.get('/admin/stats');
  return data.data;
};

export const listUsers = async (params) => {
  const { data } = await api.get('/admin/users', {
    params: cleanParams(params),
  });
  return data.data;
};

export const getUserById = async (id) => {
  const { data } = await api.get(`/admin/users/${id}`);
  return data.data.user;
};

export const createUser = async (payload) => {
  const { data } = await api.post('/admin/users', payload);
  return data.data.user;
};

export const listStores = async (params) => {
  const { data } = await api.get('/admin/stores', {
    params: cleanParams(params),
  });
  return data.data;
};

export const createStore = async (payload) => {
  const { data } = await api.post('/admin/stores', payload);
  return data.data.store;
};
