import api from "./client";

export async function confirmCtm(orderId) {
  const res = await api.post("/payments/ctm/confirm", { orderId });
  return res.data.data;
}
