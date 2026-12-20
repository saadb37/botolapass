import { Link } from "react-router-dom";

export function LogoMark({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="7" fill="#C8102E" />
      <path d="M6 9.5h20v4.7a2.4 2.4 0 0 0 0 3.6v4.7H6v-4.7a2.4 2.4 0 0 0 0-3.6z" fill="#fff" />
      <circle cx="16" cy="16" r="3.3" fill="none" stroke="#C8102E" strokeWidth="1.7" />
      <path d="M16 9.5v13" stroke="#C8102E" strokeWidth="1.7" />
    </svg>
  );
}

export default function Logo({ to = "/", tone = "light", size = 30, label = "BotolaPass" }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5" aria-label={`${label}, accueil`}>
      <LogoMark size={size} />
      <span
        className={`font-display text-[1.7rem] font-extrabold leading-none tracking-tight ${
          tone === "light" ? "text-white" : "text-atlas-900"
        }`}
      >
        Botola<span className={tone === "light" ? "text-flood-400" : "text-flag-600"}>Pass</span>
      </span>
    </Link>
  );
}
