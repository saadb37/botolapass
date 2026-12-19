import { Link } from "react-router-dom";

const base = "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2 focus-visible:ring-offset-night-950 disabled:opacity-50 disabled:pointer-events-none";
const sizes = {
  sm: "px-3 py-2 text-sm",
  md: "px-5 py-3 text-sm",
  lg: "px-7 py-3.5 text-base",
};
const variants = {
  primary: "bg-gold-gradient text-night-950 hover:brightness-110 shadow-[0_0_0_0_rgba(212,169,79,0)] hover:shadow-[0_8px_30px_rgba(212,169,79,0.25)]",
  secondary: "border border-gold-500/70 text-gold-400 hover:bg-gold-500/10 hover:text-gold-300",
  ghost: "text-white hover:bg-white/5 hover:text-gold-300",
  danger: "bg-danger/15 text-danger border border-danger/40 hover:bg-danger/25",
};

export default function Button({ as, to, href, variant = "primary", size = "md", className = "", children, ...props }) {
  const cls = `${base} ${sizes[size]} ${variants[variant]} ${className}`;
  if (to) return <Link to={to} className={cls} {...props}>{children}</Link>;
  if (href) return <a href={href} className={cls} {...props}>{children}</a>;
  const Comp = as || "button";
  return <Comp className={cls} {...props}>{children}</Comp>;
}
