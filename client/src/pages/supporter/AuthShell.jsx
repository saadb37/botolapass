import Logo from "../../components/Logo";
import Icon from "../../components/Icon";

/** Split screen for login and register: terrace green on the left, the form on the right. */
export default function AuthShell({ title, intro, children, footer }) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-[1fr_1.05fr]">
      <aside className="on-dark zellige hidden flex-col justify-between bg-atlas-800 p-12 text-white lg:flex">
        <Logo />
        <div>
          <p className="font-display text-7xl font-black uppercase leading-[0.88]">
            Le match
            <br />
            commence
            <br />
            à l'écran.
          </p>
          <ul className="mt-8 space-y-3 text-lg text-white/90">
            {["Plan du stade interactif", "Places gardées 15 minutes", "Billet nominatif avec QR code signé"].map((t) => (
              <li key={t} className="flex items-center gap-3"><Icon name="check" size={20} className="text-flood-400" />{t}</li>
            ))}
          </ul>
        </div>
        <div className="scarf -mx-12 -mb-12" aria-hidden="true" />
      </aside>
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <h1 className="font-display text-6xl font-black uppercase leading-[0.9] text-atlas-900">{title}</h1>
          <p className="mb-7 mt-3 text-muted">{intro}</p>
          {children}
          <p className="mt-6 text-muted">{footer}</p>
        </div>
      </div>
    </div>
  );
}
