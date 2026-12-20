import { Check } from "lucide-react";

export default function Stepper({ steps, current }) {
  return (
    <ol className="flex items-center gap-2 sm:gap-4 flex-wrap" aria-label="Étapes">
      {steps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={s} className="flex items-center gap-2 sm:gap-4">
            <span className={`inline-flex items-center gap-2 text-xs sm:text-sm ${active ? "text-white" : done ? "text-gold-400" : "text-muted"}`}>
              <span className={`h-7 w-7 rounded-full inline-flex items-center justify-center text-xs font-bold border ${active ? "bg-gold-gradient text-night-950 border-gold-400" : done ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-500" : "border-night-700"}`}>
                {done ? <Check size={14} /> : i + 1}
              </span>
              {s}
            </span>
            {i < steps.length - 1 && <span className="hidden sm:block h-px w-6 bg-night-700" />}
          </li>
        );
      })}
    </ol>
  );
}
