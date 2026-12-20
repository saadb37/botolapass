import api from "./client";

export async function getMatches(params = {}) {
  const res = await api.get("/matches", { params });
  const raw = res.data?.data;
  if (Array.isArray(raw)) return { items: raw, total: raw.length, page: 1, limit: raw.length };
  return { items: raw?.items || raw?.matches || [], total: raw?.total || 0, page: raw?.page || 1, limit: raw?.limit || 0 };
}

export async function getMatch(id) {
  const res = await api.get(`/matches/${id}`);
  return res.data.data;
}
