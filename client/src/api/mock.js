import { MOCK_DELAY } from "./config";

export const delay = (ms = MOCK_DELAY) => new Promise((resolve) => setTimeout(resolve, ms));

const STORAGE_KEY = "botolapass:mock-profiles";

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

// Données de démonstration stockées par utilisateur : aucun profil d'un autre
// compte ne peut être affiché.
export function getMockProfile(userId, fallback = {}) {
  if (!userId) return fallback;
  return { ...fallback, ...(readAll()[userId] || {}) };
}

export function saveMockProfile(userId, patch = {}) {
  const all = readAll();
  const current = all[userId] || {};
  const next = { ...current, ...patch };
  delete next.id;
  delete next.role;
  all[userId] = next;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  return next;
}
