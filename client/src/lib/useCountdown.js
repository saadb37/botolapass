import { useEffect, useState } from "react";

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

/** Returns { done, days, hours, minutes, seconds, total } or null without a target. */
export function useCountdown(target) {
  const now = useNow(1000);
  if (!target) return null;
  const total = new Date(target).getTime() - now;
  if (total <= 0) return { done: true, days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 };
  const s = Math.floor(total / 1000);
  return {
    done: false,
    total,
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}

const p2 = (n) => String(n).padStart(2, "0");

/** "2 j 04 h 12 min" or "04 h 12 min 09 s" when under a day. */
export function countdownText(c) {
  if (!c || c.done) return "0 min";
  if (c.days > 0) return `${c.days} j ${p2(c.hours)} h ${p2(c.minutes)} min`;
  return `${p2(c.hours)} h ${p2(c.minutes)} min ${p2(c.seconds)} s`;
}

/** "12:41" style timer for short holds. */
export function clockText(c) {
  if (!c || c.done) return "00:00";
  const totalMin = c.days * 1440 + c.hours * 60 + c.minutes;
  return `${p2(totalMin)}:${p2(c.seconds)}`;
}
