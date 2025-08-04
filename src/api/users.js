import api from './index';

export const fetchUsers = () => api.get('/users');
export const createUser = (data) => api.post('/users', data);
export const updateUser = (id, data) => api.put(`/users/${id}`, data);
export const deleteUser = (id) => api.delete(`/users/${id}`);
export const getUserById = (id) => api.get(`/users/${id}`);
export const searchUsers = (query) => api.get(`/users/search`, { params: { query } });
export const getUserRoles = (id) => api.get(`/users/${id}/roles`);
export const assignRoleToUser = (id, roleId) => api.post(`/users/${id}/roles`, { roleId });
export const removeRoleFromUser = (id, roleId) => api.delete(`/users/${id}/roles/${roleId}`);
export const getUserPermissions = (id) => api.get(`/users/${id}/permissions`);
export const assignPermissionToUser = (id, permissionId) => api.post(`/users/${id}/permissions`, { permissionId });
export const removePermissionFromUser = (id, permissionId) => api.delete(`/users/${id}/permissions/${permissionId}`);
export const getUserGroups = (id) => api.get(`/users/${id}/groups`);
export const addUserToGroup = (id, groupId) => api.post(`/users/${id}/groups`, { groupId });