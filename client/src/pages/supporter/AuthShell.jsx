import Logo from "../../components/Logo";
import Icon from "../../components/Icon";
import { Rosette } from "../../components/motion";

/** Split screen for login and register: the brand artwork on the left, the form on the right. */
export default function AuthShell({ title, intro, children, footer }) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-[1fr_1.05fr]">
      <aside className="zellige relative hidden flex-col justify-between overflow-hidden bg-navy-800 p-12 text-white lg:flex">
        <img src="/brand/logo-full.jpg" alt="" className="pointer-events-none absolute inset-0 size-full object-cover opacity-[0.16]" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/60 to-transparent" aria-hidden="true" />
        <Rosette className="spin-slow pointer-events-none absolute -right-32 -top-32 size-[28rem] text-gold-400/20" />
        <div className="relative"><Logo /></div>
        <div className="relative">
          <p className="font-display text-7xl font-black uppercase leading-[0.88]">
            Le match
            <br />
            commence
            <br />
            à l'écran.
          </p>
          <ul className="mt-8 space-y-3 text-lg text-white/90">
            {["Plan du stade interactif", "Places gardées 15 minutes", "Billet nominatif avec QR code signé"].map((t) => (
              <li key={t} className="flex items-center gap-3"><Icon name="check" size={20} className="text-gold-400" />{t}</li>
            ))}
          </ul>
        </div>
        <div className="scarf relative -mx-12 -mb-12" aria-hidden="true" />
      </aside>
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="page-in w-full max-w-md">
          <h1 className="font-display text-6xl font-black uppercase leading-[0.9] text-white">{title}</h1>
          <p className="mb-7 mt-3 text-muted">{intro}</p>
          {children}
          <p className="mt-6 text-muted">{footer}</p>
        </div>
      </div>
    </div>
  );
}
