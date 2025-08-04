import api from './index';

export const login = (credentials) => api.post('/auth/login', credentials);
export const register = (user) => api.post('/auth/register', user);