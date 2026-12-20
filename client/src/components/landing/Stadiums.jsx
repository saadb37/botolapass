import { MapPin } from "lucide-react";
import SectionTitle from "../ui/SectionTitle";

const stadiums = [
  { name: "Stade Mohammed V", city: "Casablanca", tag: "Temple du derby" },
  { name: "Complexe Moulay Abdellah", city: "Rabat", tag: "Scène nationale" },
  { name: "Stade Ibn Batouta", city: "Tanger", tag: "Fierté du Nord" },
  { name: "Stade El Massira", city: "Agadir", tag: "Cap vers le Sud" },
];

function StadiumArt() {
  return (
    <svg viewBox="0 0 120 70" className="w-full h-28 text-gold-500/50" fill="none" aria-hidden="true">
      <path d="M10 60 C10 30 30 15 60 12 C90 15 110 30 110 60" stroke="currentColor" strokeWidth="1.2" />
      <path d="M22 60 C22 38 38 26 60 24 C82 26 98 38 98 60" stroke="currentColor" strokeWidth="0.8" opacity="0.7" />
      <path d="M35 60 C35 46 46 38 60 36 C74 38 85 46 85 60" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
      <ellipse cx="60" cy="60" rx="38" ry="8" stroke="var(--color-emerald-500)" strokeWidth="1" opacity="0.6" />
      <line x1="60" y1="52" x2="60" y2="68" stroke="var(--color-emerald-500)" strokeWidth="0.8" opacity="0.5" />
    </svg>
  );
}

export default function Stadiums() {
  return (
    <section className="py-20 sm:py-24 bg-night-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionTitle
          eyebrow="Stades"
          title="Les temples du"
          highlight="football marocain"
          subtitle="Des enceintes mythiques qui font vibrer tout un pays."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stadiums.map((s) => (
            <div key={s.name} className="group bg-night-800 border border-night-700 rounded-2xl p-5 hover:border-gold-500/30 transition-all duration-200">
              <div className="bg-night-900/80 rounded-xl border border-night-700/70 mb-4 overflow-hidden">
                <StadiumArt />
              </div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-gold-400/80 mb-2">{s.tag}</p>
              <h3 className="font-display font-bold italic text-white leading-snug">{s.name}</h3>
              <p className="mt-2 text-sm text-muted flex items-center gap-2"><MapPin size={14} className="text-gold-500" /> {s.city}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
