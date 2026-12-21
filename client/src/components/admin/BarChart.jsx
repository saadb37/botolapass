import { useState } from "react";
import { fmtInt, fmtMAD } from "../../lib/format";

const dayLabel = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" }).replace(".", "");

/** Daily bars; the best day is flagged in red. data = [{ date, tickets, revenueMAD }] */
export default function BarChart({ data, metric }) {
  const [active, setActive] = useState(null);
  const values = data.map((d) => (metric === "revenue" ? d.revenueMAD : d.tickets));
  const max = Math.max(1, ...values);
  const nice = Math.pow(10, Math.floor(Math.log10(max)));
  const top = Math.ceil(max / nice) * nice;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(top * f));
  const W = 720, H = 260, L = 46, B = 30, T = 12, R = 8;
  const bw = (W - L - R) / data.length;
  const y = (v) => T + (H - T - B) * (1 - v / top);
  const best = values.indexOf(max);
  const fmt = (v) => (metric === "revenue" ? fmtMAD(v) : `${fmtInt(v)} billet${v > 1 ? "s" : ""}`);
  const shown = active ?? best;

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Ventes des ${data.length} derniers jours. Meilleur jour : ${dayLabel(data[best].date)}, ${fmt(values[best])}.`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#ffffff1a" strokeDasharray={t ? "3 4" : undefined} />
            <text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#8fa3b8">{metric === "revenue" && t >= 1000 ? `${t / 1000}k` : fmtInt(t)}</text>
          </g>
        ))}
        {data.map((d, i) => (
          <g key={d.date} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(i)} onBlur={() => setActive(null)} tabIndex={0} aria-label={`${dayLabel(d.date)} : ${fmt(values[i])}`}>
            <rect x={L + i * bw} y={T} width={bw} height={H - T - B} fill="transparent" />
            <rect className="grow-y" style={{ "--dl": `${i * 45}ms` }} x={L + i * bw + bw * 0.16} y={y(values[i])} width={bw * 0.68} height={Math.max(values[i] ? 2 : 0, H - B - y(values[i]))} rx="3" fill={i === best ? "#f0d189" : shown === i ? "#e4b952" : "#b8862b"} />
            {(i % 2 === 0 || data.length < 10) && <text x={L + i * bw + bw / 2} y={H - 10} textAnchor="middle" fontSize="11" fill="#8fa3b8">{dayLabel(d.date)}</text>}
          </g>
        ))}
      </svg>
      <p className="mt-2 text-sm text-muted" aria-live="polite">
        <span className="font-semibold text-ink">{dayLabel(data[shown].date)}</span> : {fmt(values[shown])}
        {shown === best && max > 0 && " (meilleur jour)"}
      </p>
    </div>
  );
}
