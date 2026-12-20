import { Link } from "react-router-dom";
import Logo from "../components/Logo";

const link = "text-white/75 hover:text-white hover:underline underline-offset-4";

export default function SiteFooter() {
  return (
    <footer className="on-dark no-print zellige bg-atlas-950 text-white">
      <div className="scarf" aria-hidden="true" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-white/75">
            Réserve ta place pour les matchs de la Botola Pro Inwi et de la Coupe du Trône, sans file d'attente et sans billet papier.
          </p>
        </div>
        <nav aria-label="Supporter">
          <h2 className="font-display text-xl font-extrabold">Supporter</h2>
          <ul className="mt-3 space-y-2">
            <li><Link to="/matches" className={link}>Tous les matchs</Link></li>
            <li><Link to="/my-tickets" className={link}>Mes billets</Link></li>
            <li><Link to="/account" className={link}>Mon compte</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="font-display text-xl font-extrabold">À propos</h2>
          <p className="mt-3 text-white/75">
            Projet de fin d'études, année universitaire 2025 à 2026. Le paiement CTM est simulé dans cette version.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-sm text-white/60">
        BotolaPass, développé par Saad Badar avec React, Express et MongoDB.
      </div>
    </footer>
  );
}
