export default function SectionTitle({ eyebrow, title, highlight, subtitle, align = "center", className = "" }) {
  const alignCls = align === "center" ? "text-center mx-auto" : "text-left";
  return (
    <div className={`max-w-2xl mb-12 ${alignCls} ${className}`}>
      {eyebrow && (
        <p className="text-gold-400 font-semibold tracking-[0.2em] uppercase text-xs mb-3">{eyebrow}</p>
      )}
      <h2 className="font-display font-extrabold italic text-3xl sm:text-4xl text-white leading-tight">
        {title} {highlight && <span className="text-gold-gradient">{highlight}</span>}
      </h2>
      {subtitle && <p className="mt-4 text-muted text-base sm:text-lg leading-relaxed">{subtitle}</p>}
    </div>
  );
}
