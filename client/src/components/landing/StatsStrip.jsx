import { useEffect, useRef, useState } from "react";

const stats = [
  { value: 48, suffix: "+", label: "Matchs couverts" },
  { value: 12, suffix: "", label: "Stades partenaires" },
  { value: 25, suffix: "k", label: "Supporters" },
  { value: 100, suffix: "%", label: "Billets sécurisés" },
];

function Counter({ value, suffix }) {
  const [n, setN] = useState(0);
  const ref = useRef(null);
  const [go, setGo] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setGo(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!go) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setN(value); return; }
    let start;
    const duration = 1400;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.floor(eased * value));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [go, value]);

  return <span ref={ref}>{n}{suffix}</span>;
}

export default function StatsStrip() {
  return (
    <section className="py-14 bg-night-900/60 border-y border-night-700/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <p className="text-center text-xs tracking-[0.2em] uppercase text-muted mb-8">Chiffres clés <span className="text-gold-500/70">(données démo)</span></p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="font-display font-extrabold italic text-4xl sm:text-5xl text-gold-gradient">
                <Counter value={s.value} suffix={s.suffix} />
              </p>
              <p className="mt-2 text-sm text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
