import { Link } from "react-router-dom";
import { cx } from "../lib/cx";

/** The gold ball-and-ticket emblem from the brand artwork. */
export function LogoMark({ size = 40, className }) {
  return (
    <img
      src="/brand/emblem.png"
      alt=""
      width={size * (720 / 595)}
      height={size}
      style={{ height: size, width: "auto" }}
      className={cx("select-none", className)}
      draggable="false"
    />
  );
}

/** "Botola" in white, "Pass" in gold, heavy italic like the logo. */
export function Wordmark({ className }) {
  return (
    <span className={cx("font-extrabold italic leading-none tracking-tight", className)} style={{ fontFamily: "var(--font-sans)", fontWeight: 850 }}>
      <span className="text-white">Botola</span>
      <span className="gold-text pr-[0.08em]">Pass</span>
    </span>
  );
}

export default function Logo({ to = "/", size = 36, label = "BotolaPass", wordClass = "text-[1.65rem]", className }) {
  return (
    <Link to={to} className={cx("group inline-flex items-center gap-2.5", className)} aria-label={`${label}, accueil`}>
      <LogoMark size={size} className="transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" />
      <Wordmark className={wordClass} />
    </Link>
  );
}
