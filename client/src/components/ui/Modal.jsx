import { useEffect } from "react";
import { X } from "lucide-react";

export default function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-night-950/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-night-800 border border-night-700 rounded-2xl shadow-2xl p-6 animate-fade-up">
        <div className="flex items-start justify-between gap-4 mb-4">
          {title && <h3 className="font-display font-bold italic text-xl text-white">{title}</h3>}
          <button onClick={onClose} aria-label="Fermer" className="ml-auto text-muted hover:text-white p-1 rounded-lg hover:bg-white/5">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
