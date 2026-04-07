import api from './axios';

export const getSubjects = () => api.get('/doubts/subjects');
export const getDoubts = () => api.get('/doubts');
export const getDoubtById = (id) => api.get(`/doubts/${id}`);
export const createDoubt = (data) => api.post('/doubts', data);
export const addComment = (doubtId, data) => api.post(`/doubts/${doubtId}/comments`, data);
export const markResolved = (doubtId) => api.patch(`/doubts/${doubtId}/resolve`);
