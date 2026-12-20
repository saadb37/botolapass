import { ArrowRight, ShieldCheck, QrCode, CreditCard } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Button from "../ui/Button";
import ZelligePattern from "../ui/ZelligePattern";

const C = {
  gold300: "var(--color-gold-300)",
  gold500: "var(--color-gold-500)",
  gold600: "var(--color-gold-600)",
  night950: "var(--color-night-950)",
  night800: "var(--color-night-800)",
  emerald: "var(--color-emerald-500)",
  white: "var(--color-white)",
  muted: "var(--color-muted)",
};

function HeroIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-[420px] aspect-[4/5]">
      <div className="absolute inset-0 rounded-full bg-gold-500/10 blur-3xl scale-75" />
      <svg
        viewBox="0 0 360 440"
        className="relative w-full h-full drop-shadow-night"
        role="img"
        aria-label="Illustration billet de stade"
      >
        <defs>
          <linearGradient id="goldG" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={C.gold300} />
            <stop offset="50%" stopColor={C.gold500} />
            <stop offset="100%" stopColor={C.gold600} />
          </linearGradient>
          <linearGradient id="cardG" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={C.night800} />
            <stop offset="100%" stopColor={C.night950} />
          </linearGradient>
        </defs>

        {/* stadium arc */}
        <path d="M40 360 C40 180 90 120 180 110 C270 120 320 180 320 360" fill="none" stroke={C.gold500} strokeWidth="1.5" opacity="0.35" />
        <path d="M70 360 C70 210 110 155 180 145 C250 155 290 210 290 360" fill="none" stroke={C.gold500} strokeWidth="1" opacity="0.2" />
        <path d="M100 360 C100 240 130 195 180 188 C230 195 260 240 260 360" fill="none" stroke={C.emerald} strokeWidth="1" opacity="0.25" />

        {/* pitch */}
        <ellipse cx="180" cy="350" rx="110" ry="38" fill={C.emerald} fillOpacity="0.12" stroke={C.emerald} strokeWidth="1.5" />
        <ellipse cx="180" cy="350" rx="40" ry="14" fill="none" stroke={C.emerald} strokeWidth="1" opacity="0.7" />
        <line x1="180" y1="312" x2="180" y2="388" stroke={C.emerald} strokeWidth="1" opacity="0.6" />
        <circle cx="180" cy="350" r="2.5" fill={C.gold500} />

        {/* floating ticket */}
        <g transform="translate(60,40) rotate(-6 120 130)">
          <path
            d="M20 20 h200 a10 10 0 0 1 10 10 v60 a16 16 0 0 0 0 32 v60 a10 10 0 0 1 -10 10 h-200 a10 10 0 0 1 -10 -10 v-60 a16 16 0 0 0 0 -32 v-60 a10 10 0 0 1 10 -10 z"
            fill="url(#cardG)"
            stroke="url(#goldG)"
            strokeWidth="1.5"
          />
          <line x1="165" y1="30" x2="165" y2="190" stroke={C.gold500} strokeWidth="1" strokeDasharray="4 4" opacity="0.5" />
          <text x="32" y="55" fontFamily="Poppins, sans-serif" fontWeight="800" fontStyle="italic" fontSize="18" fill={C.white}>Botola</text>
          <text x="92" y="55" fontFamily="Poppins, sans-serif" fontWeight="800" fontStyle="italic" fontSize="18" fill="url(#goldG)">Pass</text>
          <text x="32" y="82" fontFamily="Inter, sans-serif" fontSize="9" fill={C.muted} letterSpacing="2">BOTOLA PRO INWI</text>
          <text x="32" y="110" fontFamily="Poppins, sans-serif" fontWeight="700" fontSize="15" fill={C.white}>RAJA CA</text>
          <text x="32" y="128" fontFamily="Poppins, sans-serif" fontWeight="600" fontSize="11" fill={C.gold500}>vs</text>
          <text x="32" y="146" fontFamily="Poppins, sans-serif" fontWeight="700" fontSize="15" fill={C.white}>WYDAD AC</text>
          <text x="32" y="172" fontFamily="Inter, sans-serif" fontSize="9" fill={C.muted}>STADE MOHAMMED V · CASABLANCA</text>

          {/* QR placeholder */}
          <rect x="178" y="52" width="48" height="48" rx="4" fill={C.white} />
          <rect x="183" y="57" width="38" height="38" rx="2" fill="none" stroke={C.night950} strokeWidth="2" />
          <rect x="188" y="62" width="10" height="10" fill={C.night950} />
          <rect x="206" y="62" width="10" height="10" fill={C.night950} />
          <rect x="188" y="80" width="10" height="10" fill={C.night950} />
          <rect x="202" y="76" width="4" height="4" fill={C.night950} />
          <rect x="210" y="84" width="6" height="6" fill={C.night950} />
          <text x="202" y="118" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="7" fill={C.muted}>QR SÉCURISÉ</text>
          <text x="202" y="145" textAnchor="middle" fontFamily="Poppins, sans-serif" fontWeight="700" fontSize="10" fill={C.gold500}>TRIBUNE NORD</text>
          <text x="202" y="162" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="8" fill={C.white}>PORTE A · 50 DH</text>
        </g>

        {/* ball */}
        <circle cx="295" cy="120" r="26" fill="none" stroke={C.gold500} strokeWidth="1.5" opacity="0.7" />
        <path d="M295 94 L295 146 M269 120 L321 120" stroke={C.gold500} strokeWidth="0.8" opacity="0.5" />
        <circle cx="295" cy="120" r="10" fill="none" stroke={C.gold500} strokeWidth="0.8" opacity="0.5" />

        {/* stars */}
        <g fill={C.gold500}>
          <path d="M60 90 l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" opacity="0.9" />
          <path d="M320 260 l2 5 5 .5-4 3.5 1 5-4-3-4 3 1-5-4-3.5 5-.5z" opacity="0.5" />
          <path d="M45 280 l2 4 4 .5-3 3 1 4-4-2.5-4 2.5 1-4-3-3 4-.5z" opacity="0.35" />
        </g>
      </svg>
    </div>
  );
}

export default function Hero() {
  const { user } = useAuth();

  return (
    <section className="relative overflow-hidden bg-night-950">
      <ZelligePattern opacity={0.055} />
      <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-gold-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />

      {/* gold curve accents */}
      <svg className="absolute top-0 right-0 w-[55%] h-full pointer-events-none opacity-30" viewBox="0 0 600 800" fill="none" aria-hidden="true">
        <path d="M600 0 C450 150 350 250 380 400 C410 550 300 650 150 800" stroke="url(#goldG)" strokeWidth="1.5" />
        <path d="M600 100 C480 220 420 300 440 430 C460 560 360 660 240 800" stroke={C.gold500} strokeWidth="0.8" />
      </svg>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-[calc(100vh-4.5rem)]">
        <div className="animate-fade-up">
          <p className="inline-flex items-center gap-2 text-gold-400 font-semibold tracking-[0.2em] uppercase text-xs mb-5">
            <span className="h-px w-8 bg-gold-500" /> Billetterie officielle du football marocain
          </p>
          <h1 className="font-display font-extrabold italic text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.05] tracking-tight">
            Vivez la Botola.{" "}
            <span className="text-gold-gradient">Réservez votre place en un clic.</span>
          </h1>
          <p className="mt-6 text-muted text-lg leading-relaxed max-w-xl">
            Billets officiels, paiement simple, QR code sécurisé. Soutenez votre équipe depuis les tribunes.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button to="/matches" size="lg">
              Voir les matchs <ArrowRight size={18} />
            </Button>
            {user ? (
              <Button to="/tickets" variant="secondary" size="lg">
                Mes billets
              </Button>
            ) : (
              <Button to="/register" variant="secondary" size="lg">
                Créer un compte
              </Button>
            )}
          </div>
          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted">
            <span className="inline-flex items-center gap-2"><ShieldCheck size={16} className="text-emerald-500" /> Billets nominatifs</span>
            <span className="inline-flex items-center gap-2"><QrCode size={16} className="text-gold-400" /> QR code sécurisé</span>
            <span className="inline-flex items-center gap-2"><CreditCard size={16} className="text-gold-400" /> Paiement CTM</span>
          </div>
        </div>

        <div className="animate-fade-up delay-200">
          <HeroIllustration />
        </div>
      </div>
    </section>
  );
}
