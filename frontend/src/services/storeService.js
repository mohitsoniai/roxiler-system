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

export const listStores = async (params) => {
  const { data } = await api.get('/stores', {
    params: cleanParams(params),
  });
  return data.data;
};

export const getStoreById = async (id) => {
  const { data } = await api.get(`/stores/${id}`);
  return data.data.store;
};

export const submitRating = async (payload) => {
  const { data } = await api.post('/ratings', payload);
  return data.data;
};

export const updateRating = async (ratingId, payload) => {
  const { data } = await api.put(`/ratings/${ratingId}`, payload);
  return data.data;
};

export const getMyRatings = async () => {
  const { data } = await api.get('/ratings/my');
  return data.data.ratings;
};
