import api from "./client";
import { USE_MOCK } from "./config";
import { delay, getMockProfile, saveMockProfile } from "./mock";

export async function register(payload) {
  const res = await api.post("/auth/register", payload);
  return res.data.data;
}

export async function login(identifier, password) {
  const res = await api.post("/auth/login", { identifier, password });
  return res.data.data;
}

export async function me() {
  const res = await api.get("/auth/me");
  return res.data.data;
}

export async function updateProfile(payload) {
  if (USE_MOCK) {
    await delay();
    return saveMockProfile(payload.id, payload);
  }
  const res = await api.patch("/auth/me", payload);
  return res.data.data;
}

export async function changePassword(payload) {
  if (USE_MOCK) {
    await delay();
    return { success: true, demo: true };
  }
  const res = await api.post("/auth/change-password", payload);
  return res.data.data;
}

export async function getStoredProfile(userId, fallback) {
  return getMockProfile(userId, fallback);
}
