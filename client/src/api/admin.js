import api from "./client";

export const getAdminStats = () => api.get("/admin/stats").then((r) => r.data.data);

// Stadiums & Zones
export const getAdminStadiums = () => api.get("/admin/stadiums").then((r) => r.data.data);
export const createStadium = (payload) => api.post("/admin/stadiums", payload).then((r) => r.data.data);
export const updateStadium = (id, payload) => api.patch(`/admin/stadiums/${id}`, payload).then((r) => r.data.data);
export const deleteStadium = (id) => api.delete(`/admin/stadiums/${id}`).then((r) => r.data.data);

export const createZone = (stadiumId, payload) =>
  api.post(`/admin/stadiums/${stadiumId}/zones`, payload).then((r) => r.data.data);
export const updateZone = (id, payload) => api.patch(`/admin/zones/${id}`, payload).then((r) => r.data.data);
export const deleteZone = (id) => api.delete(`/admin/zones/${id}`).then((r) => r.data.data);

// Matches
export const getAdminMatches = (params = {}) => api.get("/admin/matches", { params }).then((r) => r.data.data);
export const createAdminMatch = (payload) => api.post("/admin/matches", payload).then((r) => r.data.data);
export const updateAdminMatch = (id, payload) => api.patch(`/admin/matches/${id}`, payload).then((r) => r.data.data);
export const archiveAdminMatch = (id) => api.delete(`/admin/matches/${id}`).then((r) => r.data.data);

// Orders
export const getAdminOrders = (params = {}) => api.get("/admin/orders", { params }).then((r) => r.data);
export const getAdminOrderDetail = (id) => api.get(`/admin/orders/${id}`).then((r) => r.data.data);

// Users
export const getAdminUsers = (params = {}) => api.get("/admin/users", { params }).then((r) => r.data);
export const toggleAdminUser = (id, isActive) =>
  api.patch(`/admin/users/${id}`, { isActive }).then((r) => r.data.data);
