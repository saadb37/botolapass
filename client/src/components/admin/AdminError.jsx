import { AlertTriangle } from "lucide-react";

export default function AdminError({ message, onRetry }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-danger/10 border border-danger/30 text-danger text-sm"
    >
      <AlertTriangle size={18} className="shrink-0" />
      <span className="flex-1">{message}</span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-3 py-1.5 rounded-lg border border-danger/40 text-danger hover:bg-danger/15 transition-colors"
        >
          Réessayer
        </button>
      )}
    </div>
  );
}
