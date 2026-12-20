import { useEffect, useId, useRef } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";
import { cx } from "../lib/cx";

/* ---------------------------------------------------------------- Button */

const VARIANTS = {
  primary: "bg-flag-600 text-white hover:bg-flag-700 disabled:bg-flag-600/40",
  dark: "bg-atlas-800 text-white hover:bg-atlas-900 disabled:bg-atlas-800/40",
  outline: "border border-atlas-800/35 text-atlas-900 hover:border-atlas-800 hover:bg-atlas-50 disabled:opacity-50",
  light: "bg-white text-atlas-900 hover:bg-atlas-50 disabled:opacity-60",
  onDark: "border border-white/35 text-white hover:bg-white/10 disabled:opacity-60 on-dark",
  ghost: "text-atlas-800 hover:bg-atlas-800/10 disabled:opacity-50",
  danger: "border border-flag-600/40 bg-white text-flag-700 hover:bg-flag-100 disabled:opacity-50",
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
    "inline-flex shrink-0 select-none items-center justify-center rounded-sm font-semibold transition-colors",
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
          "w-full rounded-sm border bg-white px-3 text-[15px] text-ink placeholder:text-muted/70 focus:border-atlas-700 focus:outline-none focus:ring-2 focus:ring-atlas-700/25 disabled:bg-atlas-50 disabled:text-muted",
          As === "textarea" ? "min-h-24 py-2.5" : "h-11",
          error ? "border-flag-600" : "border-line",
          inputClassName
        )}
        {...rest}
      >
        {children}
      </As>
      {note && (
        <p id={`${fid}-note`} className={cx("mt-1.5 text-sm", error ? "text-flag-700" : "text-muted")}>
          {note}
        </p>
      )}
    </div>
  );
}

/* ----------------------------------------------------------------- Badge */

const TONES = {
  good: "bg-atlas-100 text-atlas-900",
  warn: "bg-flood-100 text-flood-700",
  bad: "bg-flag-100 text-flag-700",
  neutral: "bg-[#e4eae6] text-muted",
  dark: "bg-atlas-900 text-white",
};

export function Badge({ tone = "neutral", dot = true, className, children }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 rounded-[3px] px-2 py-0.5 text-xs font-semibold", TONES[tone], className)}>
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
    <div className={cx("rounded-sm border border-dashed border-atlas-800/25 bg-white/60 px-6 py-12 text-center", className)}>
      <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-atlas-100 text-atlas-800">
        <Icon name={icon} size={24} />
      </div>
      <h3 className="font-display text-2xl font-extrabold leading-none text-atlas-900">{title}</h3>
      {children && <p className="mx-auto mt-2 max-w-md text-muted">{children}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function ErrorNote({ children, onRetry, className }) {
  return (
    <div role="alert" className={cx("flex items-start gap-3 rounded-sm border border-flag-600/30 bg-flag-100 px-4 py-3 text-flag-700", className)}>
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
  const color = v >= 0.9 ? "bg-flag-600" : v >= 0.7 ? "bg-flood-400" : "bg-atlas-600";
  return (
    <div
      className={cx("h-1.5 w-full overflow-hidden rounded-full bg-atlas-100", className)}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v * 100)}
      aria-label={label || "Taux de remplissage"}
    >
      <div className={cx("h-full rounded-full", color)} style={{ width: `${v * 100}%` }} />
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
              active ? "border-flag-600 text-atlas-900" : "border-transparent text-muted hover:text-atlas-900"
            )}
          >
            {t.label}
            {t.count != null && (
              <span className={cx("tnum rounded-[3px] px-1.5 text-xs", active ? "bg-atlas-900 text-white" : "bg-[#e4eae6] text-muted")}>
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
              "h-10 rounded-sm border px-4 text-sm font-semibold transition-colors",
              active ? "border-atlas-900 bg-atlas-900 text-white" : "border-line bg-white text-ink hover:border-atlas-700"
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
    panel.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previous?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-atlas-950/65" onClick={onClose} aria-hidden="true" />
      <div
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cx(
          "pop-in relative flex max-h-[92vh] w-full flex-col rounded-t-md bg-white shadow-lift focus:outline-none sm:rounded-sm",
          wide ? "sm:max-w-2xl" : "sm:max-w-lg"
        )}
      >
        <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
          <h2 className="font-display text-3xl font-extrabold leading-none text-atlas-900">{title}</h2>
          <button type="button" onClick={onClose} className="-mr-2 rounded-sm p-2 text-muted hover:bg-atlas-50 hover:text-ink" aria-label="Fermer">
            <Icon name="x" size={20} />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-3 border-t border-line bg-atlas-50 px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

/* --------------------------------------------------------- Page header */

export function PageHeader({ title, subtitle, actions, className }) {
  return (
    <div className={cx("mb-6 flex flex-wrap items-end justify-between gap-4", className)}>
      <div>
        <h1 className="font-display text-4xl font-extrabold leading-none text-atlas-900 sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}
