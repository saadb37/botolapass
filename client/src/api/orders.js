import api from "./client";

export async function createOrder(payload) {
  const res = await api.post("/orders", payload);
  const data = res.data?.data || {};
  return data.order ? { ...data.order, payment: data.payment } : data;
}

export async function getOrder(id) {
  const res = await api.get(`/orders/${id}`);
  const data = res.data?.data || {};
  return data.order ? { ...data.order, payment: data.payment } : data;
}

export async function getMyOrders() {
  const res = await api.get("/orders/my");
  const raw = res.data?.data;
  return Array.isArray(raw) ? raw : raw?.items || [];
}
