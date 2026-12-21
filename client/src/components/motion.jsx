import { useEffect, useRef, useState } from "react";
import { cx } from "../lib/cx";
import { canHover, easeOutCubic, prefersReducedMotion } from "../lib/motion";

/** Fades and lifts its children into view the first time they scroll on screen. `delay` staggers siblings. */
export function Reveal({ as: As = "div", delay = 0, className, children, ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(() => typeof IntersectionObserver === "undefined" || prefersReducedMotion());

  useEffect(() => {
    const el = ref.current;
    if (shown || !el) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shown]);

  return (
    <As ref={ref} style={{ "--d": Math.min(delay, 8) }} className={cx("reveal", shown && "is-in", className)} {...rest}>
      {children}
    </As>
  );
}

/** Counts up to `value` whenever it changes. */
export function CountUp({ value, decimals = 0, duration = 1100, className }) {
  const target = Number(value) || 0;
  const reduced = prefersReducedMotion();
  const [n, setN] = useState(reduced ? target : 0);
  const from = useRef(reduced ? target : 0);

  useEffect(() => {
    if (reduced) return undefined;
    const a = from.current;
    const start = performance.now();
    let raf = requestAnimationFrame(function step(now) {
      const t = Math.min(1, (now - start) / duration);
      const v = a + (target - a) * easeOutCubic(t);
      from.current = v;
      setN(v);
      if (t < 1) raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [target, duration, reduced]);

  const shown = reduced ? target : n;
  return (
    <span className={cx("tnum", className)}>
      {shown.toLocaleString("fr-FR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
    </span>
  );
}

/** 3D tilt that follows the pointer, with a moving glare. Disabled on touch and for reduced motion. */
export function Tilt({ max = 8, className, children, ...rest }) {
  const ref = useRef(null);

  const move = (e) => {
    if (!canHover() || prefersReducedMotion()) return;
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.transform = `perspective(900px) rotateY(${(px - 0.5) * max * 2}deg) rotateX(${-(py - 0.5) * max * 2}deg) scale(1.02)`;
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={leave} className={cx("tilt", className)} {...rest}>
      {children}
      <span className="tilt-glare" aria-hidden="true" />
    </div>
  );
}

/** Section with a gold light that follows the cursor. Put content inside `relative z-10`. */
export function Spotlight({ as: As = "section", className, children, ...rest }) {
  const onMove = (e) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--sx", `${e.clientX - r.left}px`);
    el.style.setProperty("--sy", `${e.clientY - r.top}px`);
  };
  return (
    <As onPointerMove={onMove} className={cx("spotlight", className)} {...rest}>
      {children}
    </As>
  );
}

/** Endless horizontal ticker. The duplicate group is hidden from screen readers. */
export function Marquee({ children, className, label }) {
  return (
    <div className={cx("marquee overflow-hidden", className)} role="region" aria-label={label}>
      <div className="marquee-track">
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}

const COLORS = ["#f6e3a8", "#e4b952", "#d4a03a", "#ffffff", "#3dbb85"];

/** One-shot burst of gold confetti, centred on its parent (which must be `relative`). */
export function Confetti({ count = 48 }) {
  const [bits] = useState(() =>
    Array.from({ length: count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const dist = 90 + Math.random() * 190;
      return {
        x: Math.cos(angle) * dist,
        up: -(70 + Math.random() * 130),
        down: Math.sin(angle) * dist * 0.35 + 150 + Math.random() * 130,
        r: Math.random() * 720 - 360,
        s: 6 + Math.random() * 7,
        c: COLORS[i % COLORS.length],
        dl: Math.random() * 0.18,
      };
    })
  );
  if (prefersReducedMotion()) return null;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden="true">
      {bits.map((b, i) => (
        <span
          key={i}
          className="confetti"
          style={{ "--x": `${b.x}px`, "--up": `${b.up}px`, "--down": `${b.down}px`, "--r": `${b.r}deg`, "--s": `${b.s}px`, "--dl": `${b.dl}s`, background: b.c }}
        />
      ))}
    </div>
  );
}

/** Circle and tick that draw themselves. */
export function AnimatedCheck({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <circle className="check-circle" cx="28" cy="28" r="25" stroke="#e4b952" strokeWidth="3" pathLength="1" />
      <path className="check-mark" d="M17 29.5 25 37.5 40 20" stroke="#e4b952" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength="1" />
    </svg>
  );
}

const star = (n, R, r, rot = 0) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = (Math.PI * i) / n + rot - Math.PI / 2;
    const rad = i % 2 ? r : R;
    return `${(100 + rad * Math.cos(a)).toFixed(2)},${(100 + rad * Math.sin(a)).toFixed(2)}`;
  }).join(" ");

/** Twelve-point zellige rosette, the pattern in the corners of the logo. */
export function Rosette({ className }) {
  return (
    <svg viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="0.6" className={className} aria-hidden="true">
      <circle cx="100" cy="100" r="98" />
      <circle cx="100" cy="100" r="76" strokeOpacity="0.6" />
      <polygon points={star(12, 96, 64)} />
      <polygon points={star(12, 96, 64, Math.PI / 12)} />
      <polygon points={star(12, 70, 44, Math.PI / 24)} strokeOpacity="0.8" />
      <circle cx="100" cy="100" r="34" strokeOpacity="0.5" />
      <polygon points={star(6, 30, 16)} strokeOpacity="0.9" />
    </svg>
  );
}
