// All kickoff times are shown in Moroccan time, whatever the viewer's device says.
const TZ = "Africa/Casablanca";

const fmt = (opts) => new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, ...opts });
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

const timeF = fmt({ hour: "2-digit", minute: "2-digit" });
const dayLongF = fmt({ weekday: "long", day: "numeric", month: "long" });
const dayShortF = fmt({ weekday: "short", day: "numeric", month: "short" });
const dateF = fmt({ day: "2-digit", month: "2-digit", year: "numeric" });
const dayKeyF = new Intl.DateTimeFormat("sv-SE", { timeZone: TZ });

export const fmtTime = (d) => timeF.format(new Date(d));
export const fmtDayLong = (d) => cap(dayLongF.format(new Date(d)));
export const fmtDayShort = (d) => dayShortF.format(new Date(d)).replace(".", "");
export const fmtDate = (d) => dateF.format(new Date(d));
export const fmtDateTime = (d) => `${fmtDayShort(d)} à ${fmtTime(d)}`;
export const dayKey = (d) => dayKeyF.format(new Date(d));

export const fmtMAD = (n) => `${Number(n || 0).toLocaleString("fr-FR")} MAD`;
export const fmtInt = (n) => Number(n || 0).toLocaleString("fr-FR");

export const initials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");

/** "Dans 3 h", "Demain", "Dans 5 jours"... */
export function fromNow(date, now = Date.now()) {
  const diff = new Date(date).getTime() - now;
  if (diff <= 0) return "Coup d'envoi donné";
  const min = Math.round(diff / 60000);
  if (min < 60) return `Dans ${Math.max(min, 1)} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `Dans ${h} h`;
  const days = Math.round(diff / 86400000);
  if (days <= 1) return "Demain";
  return `Dans ${days} jours`;
}

export const QR_UNLOCK_MS = 4 * 60 * 60 * 1000;
export const qrAvailableAt = (kickoffAt) => new Date(new Date(kickoffAt).getTime() - QR_UNLOCK_MS);

/** Short human code printed on a ticket. */
export const ticketCode = (id = "") => `BP-${String(id).slice(-8).toUpperCase()}`;

/** Group an array by Moroccan calendar day, keeping order. */
export function groupByDay(items, getDate) {
  const map = new Map();
  for (const item of items) {
    const key = dayKey(getDate(item));
    if (!map.has(key)) map.set(key, { key, date: getDate(item), items: [] });
    map.get(key).items.push(item);
  }
  return [...map.values()];
}
