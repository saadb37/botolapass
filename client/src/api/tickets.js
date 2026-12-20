import api from "./client";

export async function getMyTickets() {
  const res = await api.get("/tickets/my");
  return res.data.data || [];
}

export async function getTicket(id) {
  const res = await api.get(`/tickets/${id}`);
  return res.data.data;
}

export async function getTicketQr(id) {
  const res = await api.get(`/tickets/${id}/qr`);
  return res.data.data;
}
