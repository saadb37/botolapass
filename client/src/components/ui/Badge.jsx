const variants = {
  gold: "bg-gold-500/15 text-gold-400 border-gold-500/30",
  green: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",
  muted: "bg-white/5 text-muted border-night-700",
  danger: "bg-danger/15 text-danger border-danger/30",
  warning: "bg-warning/15 text-warning border-warning/30",
};

export default function Badge({ children, variant = "gold", className = "" }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}
