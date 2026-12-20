import { Minus, Plus } from "lucide-react";

export default function QuantitySelector({ value, onChange, max = 4, min = 1 }) {
  const change = (n) => onChange(Math.max(min, Math.min(max, n)));
  return (
    <div className="inline-flex items-center rounded-xl border border-night-700 bg-night-900/60 overflow-hidden">
      <button type="button" aria-label="Diminuer la quantité" onClick={() => change(value - 1)} disabled={value <= min} className="h-11 w-11 inline-flex items-center justify-center text-muted hover:text-white hover:bg-white/5 disabled:opacity-30"><Minus size={16} /></button>
      <span className="w-12 text-center font-semibold text-white" aria-live="polite">{value}</span>
      <button type="button" aria-label="Augmenter la quantité" onClick={() => change(value + 1)} disabled={value >= max} className="h-11 w-11 inline-flex items-center justify-center text-muted hover:text-white hover:bg-white/5 disabled:opacity-30"><Plus size={16} /></button>
    </div>
  );
}
