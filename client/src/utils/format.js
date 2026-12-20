export function formatDateFr(value, opts = {}) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    ...opts,
  }).format(d);
}

export function formatDateShortFr(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(value));
}

export function formatPriceDH(value) {
  const n = Number(value || 0);
  return `${new Intl.NumberFormat("fr-MA").format(n)} DH`;
}

export function formatPhoneMA(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (digits.length === 10 && digits.startsWith("0")) return digits.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, "$1 $2 $3 $4 $5");
  if (digits.length === 12 && digits.startsWith("212")) return `+212 ${digits.slice(3, 5)} ${digits.slice(5, 7)} ${digits.slice(7, 9)} ${digits.slice(9)}`;
  return value;
}

export function normalizePhoneMA(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (digits.length === 10 && digits.startsWith("0")) return `212${digits.slice(1)}`;
  if (digits.length === 12 && digits.startsWith("212")) return digits;
  if (digits.length === 9) return `212${digits}`;
  return digits;
}

export function isValidPhoneMA(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return (digits.length === 10 && /^0[67]/.test(digits)) || (digits.length === 12 && /^212[67]/.test(digits));
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || ""));
}

export function isValidCin(value) {
  return /^[A-Za-z]{1,2}\d{4,6}$/.test(String(value || "").trim());
}

export function passwordStrength(value) {
  const v = String(value || "");
  let score = 0;
  if (v.length >= 6) score++;
  if (v.length >= 10) score++;
  if (/[A-Za-z]/.test(v) && /\d/.test(v)) score++;
  if (/[^A-Za-z0-9]/.test(v)) score++;
  return { score, label: ["Très faible", "Faible", "Moyen", "Bon", "Excellent"][score] };
}
