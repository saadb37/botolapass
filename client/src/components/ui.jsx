import { createPortal } from "react-dom";
import { useEffect, useId, useRef } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";
import { cx } from "../lib/cx";

/* ---------------------------------------------------------------- Button */

const VARIANTS = {
  primary: "btn-gold btn-shine text-navy-950",
  dark: "bg-navy-600 text-white hover:bg-navy-500 disabled:opacity-50",
  outline: "border border-gold-400/45 text-gold-300 hover:border-gold-400 hover:bg-gold-400/10 disabled:opacity-50",
  light: "bg-white text-navy-900 hover:bg-gold-100 disabled:opacity-60",
  onDark: "border border-white/30 text-white hover:border-white/60 hover:bg-white/10 disabled:opacity-60",
  ghost: "text-gold-300 hover:bg-gold-400/10 disabled:opacity-50",
  danger: "border border-red-400/40 text-red-300 hover:bg-red-500/10 disabled:opacity-50",
};
const SIZES = {
  sm: "h-9 gap-1.5 px-3 text-sm",
  md: "h-11 gap-2 px-5 text-[15px]",
  lg: "h-[3.25rem] gap-2.5 px-7 text-base",
};

export function Spinner({ size = 18, className }) {
  return (
    <svg className={cx("animate-spin", className)} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * <Button>, <Button to="/x"> (router link), <Button href="..."> or <Button type="submit">.
 * variant: primary | dark | outline | light | onDark | ghost | danger. size: sm | md | lg.
 */
export function Button({ to, href, variant = "primary", size = "md", loading = false, icon, className, children, ...rest }) {
  const cls = cx(
    "inline-flex shrink-0 select-none items-center justify-center rounded-md font-bold transition-colors active:scale-[0.97]",
    VARIANTS[variant],
    SIZES[size],
    className
  );
  const lead = loading ? <Spinner size={16} /> : icon ? <Icon name={icon} size={size === "sm" ? 16 : 18} /> : null;
  if (to) {
    return (
      <Link to={to} className={cls} {...rest}>
        {lead}
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={cls} {...rest}>
        {lead}
        {children}
      </a>
    );
  }
  return (
    <button type="button" className={cls} {...rest} disabled={rest.disabled || loading}>
      {lead}
      {children}
    </button>
  );
}

/* ----------------------------------------------------------------- Field */

/** Labelled input. as="select" | "textarea" for other controls. */
export function Field({ label, hint, error, as: As = "input", className, inputClassName, id, children, ...rest }) {
  const auto = useId();
  const fid = id || auto;
  const note = error || hint;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={fid} className="mb-1.5 block text-sm font-semibold text-ink">
          {label}
        </label>
      )}
      <As
        id={fid}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${fid}-note` : undefined}
        className={cx(
          "w-full rounded-md border bg-field px-3 text-[15px] text-ink placeholder:text-muted/60 transition-shadow focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/25 disabled:bg-navy-800 disabled:text-muted",
          As === "textarea" ? "min-h-24 py-2.5" : "h-11",
          error ? "border-red-400" : "border-line",
          inputClassName
        )}
        {...rest}
      >
        {children}
      </As>
      {note && (
        <p id={`${fid}-note`} className={cx("mt-1.5 text-sm", error ? "text-red-300" : "text-muted")}>
          {note}
        </p>
      )}
    </div>
  );
}

/* ----------------------------------------------------------------- Badge */

const TONES = {
  good: "bg-jade-500/15 text-jade-300",
  warn: "bg-gold-400/15 text-gold-300",
  bad: "bg-red-500/15 text-red-300",
  neutral: "bg-white/8 text-muted",
  dark: "bg-gold-400 text-navy-950",
};

export function Badge({ tone = "neutral", dot = true, className, children }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold", TONES[tone], className)}>
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
}

const STATUS = {
  match: {
    SCHEDULED: ["neutral", "Programmé"],
    OPEN: ["good", "Billetterie ouverte"],
    CLOSED: ["warn", "Billetterie fermée"],
    FINISHED: ["neutral", "Terminé"],
  },
  order: {
    PENDING: ["warn", "En attente"],
    CONFIRMED: ["good", "Confirmée"],
    FAILED: ["bad", "Échec"],
    CANCELLED: ["neutral", "Annulée"],
    EXPIRED: ["neutral", "Expirée"],
  },
  ticket: {
    VALID: ["good", "Valide"],
    USED: ["neutral", "Utilisé"],
    CANCELLED: ["bad", "Annulé"],
  },
  payment: {
    PENDING: ["warn", "En attente"],
    CONFIRMED: ["good", "Payé"],
    FAILED: ["bad", "Échec"],
  },
  user: {
    true: ["good", "Actif"],
    false: ["bad", "Désactivé"],
  },
};

/** <StatusBadge kind="match|order|ticket|payment|user" value="OPEN" /> */
export function StatusBadge({ kind, value, className }) {
  const [tone, label] = STATUS[kind]?.[String(value)] || ["neutral", String(value)];
  return (
    <Badge tone={tone} className={className}>
      {label}
    </Badge>
  );
}

/* ------------------------------------------------------ Loading / empty */

export function Skeleton({ className }) {
  return <div className={cx("skeleton rounded-sm", className)} aria-hidden="true" />;
}

export function EmptyState({ icon = "ticket", title, children, action, className }) {
  return (
    <div className={cx("rounded-lg border border-dashed border-gold-400/30 bg-card/60 px-6 py-12 text-center", className)}>
      <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-gold-400/12 text-gold-400">
        <Icon name={icon} size={24} />
      </div>
      <h3 className="font-display text-2xl font-extrabold leading-none text-white">{title}</h3>
      {children && <p className="mx-auto mt-2 max-w-md text-muted">{children}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function ErrorNote({ children, onRetry, className }) {
  return (
    <div role="alert" className={cx("flex items-start gap-3 rounded-md border border-red-400/30 bg-red-500/10 px-4 py-3 text-red-200", className)}>
      <Icon name="alert" size={20} className="mt-0.5 shrink-0" />
      <div className="flex-1 text-sm font-medium">{children}</div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="text-sm font-bold underline underline-offset-2">
          Réessayer
        </button>
      )}
    </div>
  );
}

/* --------------------------------------------------------------- Meter */

/** Fill bar. `value` is the share taken (0..1): green, then yellow past 70%, red past 90%. */
export function Meter({ value, className, label }) {
  const v = Math.min(1, Math.max(0, value || 0));
  const color = v >= 0.9 ? "bg-red-400" : v >= 0.7 ? "bg-gold-400" : "bg-jade-400";
  return (
    <div
      className={cx("h-1.5 w-full overflow-hidden rounded-full bg-white/10", className)}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v * 100)}
      aria-label={label || "Taux de remplissage"}
    >
      <div className={cx("grow-x h-full rounded-full", color)} style={{ width: `${v * 100}%` }} />
    </div>
  );
}

/* --------------------------------------------------------------- Tabs */

/** Underlined tabs. tabs = [{ value, label, count? }] */
export function Tabs({ tabs, value, onChange, className, label = "Sections" }) {
  return (
    <div role="tablist" aria-label={label} className={cx("flex gap-6 overflow-x-auto border-b border-line", className)}>
      {tabs.map((t) => {
        const active = t.value === value;
        return (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.value)}
            className={cx(
              "-mb-px flex items-center gap-2 whitespace-nowrap border-b-[3px] px-0.5 pb-3 pt-1 font-semibold transition-colors",
              active ? "border-gold-400 text-white" : "border-transparent text-muted hover:text-white"
            )}
          >
            {t.label}
            {t.count != null && (
              <span className={cx("tnum rounded-[3px] px-1.5 text-xs", active ? "bg-gold-400 text-navy-950" : "bg-white/10 text-muted")}>
                {t.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Pill-less segmented filter. options = [{ value, label }] */
export function Segmented({ options, value, onChange, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-1.5">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cx(
              "h-10 rounded-full border px-4 text-sm font-semibold transition-colors",
              active ? "border-gold-400 bg-gold-400 text-navy-950" : "border-line bg-card text-ink hover:border-gold-400/60"
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* --------------------------------------------------------------- Modal */

export function Modal({ open, onClose, title, children, footer, wide = false }) {
  const panel = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    panel.current?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previous?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  // Portal to <body>: an animated page container would otherwise trap the modal below the sticky headers.
  return createPortal(
    <div className="fixed inset-0 z-50 overflow-y-auto overscroll-contain">
      <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      {/* The whole overlay scrolls, so on a short window the title and first fields stay reachable. */}
      <div className="relative flex min-h-full items-end justify-center sm:items-center sm:p-6">
      <div
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cx(
          "pop-in relative flex w-full flex-col rounded-t-xl border border-line bg-navy-700 shadow-lift focus:outline-none sm:rounded-xl",
          wide ? "sm:max-w-2xl" : "sm:max-w-lg"
        )}
      >
        <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
          <h2 className="font-display text-3xl font-extrabold leading-none text-white">{title}</h2>
          <button type="button" onClick={onClose} className="-mr-2 rounded-sm p-2 text-muted hover:bg-white/10 hover:text-white" aria-label="Fermer">
            <Icon name="x" size={20} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-3 border-t border-line bg-navy-800 px-6 py-4">{footer}</div>}
      </div>
      </div>
    </div>,
    document.body
  );
}

/* --------------------------------------------------------- Page header */

export function PageHeader({ title, subtitle, actions, className }) {
  return (
    <div className={cx("fade-up mb-6 flex flex-wrap items-end justify-between gap-4", className)} style={{ "--i": 0 }}>
      <div>
        <h1 className="font-display text-4xl font-extrabold leading-none text-white sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}
