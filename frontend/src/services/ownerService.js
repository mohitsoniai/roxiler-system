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

export const getOwnerDashboard = async () => {
  const { data } = await api.get('/owner/dashboard');
  return data.data;
};

export const getOwnerRatings = async (params) => {
  const { data } = await api.get('/owner/ratings', {
    params: cleanParams(params),
  });
  return data.data;
};
