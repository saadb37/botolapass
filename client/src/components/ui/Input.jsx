export default function Input({ label, error, className = "", id, ...props }) {
  const inputId = id || props.name;
  return (
    <label className="block">
      {label && <span className="block text-sm text-muted mb-1.5">{label}</span>}
      <input
        id={inputId}
        className={`w-full bg-night-900 border border-night-700 rounded-xl px-4 py-3 text-white placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-gold-500/60 focus:border-gold-500 transition-colors ${error ? "border-danger/60 focus:ring-danger/40" : ""} ${className}`}
        {...props}
      />
      {error && <span className="mt-1.5 block text-sm text-danger">{error}</span>}
    </label>
  );
}
