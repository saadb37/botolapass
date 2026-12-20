import Button from "../ui/Button";
import { formatPriceDH } from "../../utils/format";

export default function ZoneRow({ zone, selected, onSelect }) {
  const remaining = zone.remaining ?? zone.capacity ?? 0;
  const capacity = zone.capacity || 1;
  const pct = Math.max(0, Math.min(100, (remaining / capacity) * 100));
  const color = remaining <= 0 ? "bg-muted" : pct < 10 ? "bg-danger" : pct < 30 ? "bg-warning" : "bg-emerald-500";
  const soldOut = remaining <= 0;
  return (
    <div className={`rounded-xl border p-4 flex flex-wrap items-center gap-4 ${selected ? "border-gold-500/50 bg-gold-500/5" : "border-night-700 bg-night-900/40"}`}>
      <div className="min-w-[140px] flex-1">
        <div className="flex items-center justify-between gap-3">
          <p className="font-semibold text-white">{zone.name}</p>
          <p className="text-gold-400 font-bold">{formatPriceDH(zone.priceMAD)}</p>
        </div>
        <div className="mt-2 h-1.5 w-full bg-night-700 rounded-full overflow-hidden">
          <div className={`h-full ${color} transition-all`} style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-1.5 text-xs text-muted">{soldOut ? "Complet" : `${remaining} place(s) restante(s) sur ${capacity}`}</p>
      </div>
      <Button size="sm" variant={selected ? "primary" : "secondary"} disabled={soldOut} onClick={() => onSelect(zone)}>
        {soldOut ? "Complet" : selected ? "Sélectionnée" : "Choisir"}
      </Button>
    </div>
  );
}
