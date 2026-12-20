import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { useToast } from "../../context/ToastContext";

export default function CopyField({ label, value, mono = true }) {
  const { success, error } = useToast();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(String(value));
      setCopied(true);
      success(`${label} copié`);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      error("Copie impossible. Sélectionnez le texte manuellement.");
    }
  };

  return (
    <div className="bg-night-900/70 border border-night-700 rounded-xl p-4">
      <p className="text-xs uppercase tracking-wider text-muted mb-1">{label}</p>
      <div className="flex items-center justify-between gap-3">
        <p className={`${mono ? "font-mono tracking-wider" : "font-semibold"} text-xl sm:text-2xl text-white break-all`}>{value || "—"}</p>
        <button
          type="button"
          onClick={copy}
          aria-label={`Copier ${label}`}
          className="shrink-0 h-9 w-9 rounded-lg border border-night-700 flex items-center justify-center text-muted hover:text-gold-400 hover:border-gold-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
        >
          {copied ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} />}
        </button>
      </div>
    </div>
  );
}
