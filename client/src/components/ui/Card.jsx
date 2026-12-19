export default function Card({ className = "", children, hover = false, ...props }) {
  return (
    <div
      className={`bg-night-800 border border-night-700 rounded-2xl ${hover ? "transition-all duration-200 hover:-translate-y-1 hover:border-gold-500/30 hover:shadow-[0_12px_40px_rgba(212,169,79,0.08)]" : ""} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
