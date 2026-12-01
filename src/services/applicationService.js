import api from './api';

export const getApplications = async (params = {}) => {
  const response = await api.get('/applications', { params });
  return response.data;
};

export const getApplicationById = async (id) => {
  const response = await api.get(`/applications/${id}`);
  return response.data;
};

export const createApplication = async (payload) => {
  const response = await api.post('/applications', payload);
  return response.data;
};

export const updateApplication = async (id, payload) => {
  const response = await api.put(`/applications/${id}`, payload);
  return response.data;
};

export const deleteApplication = async (id) => {
  const response = await api.delete(`/applications/${id}`);
  return response.data;
};
