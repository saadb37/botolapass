import { Link } from "react-router-dom";
import { Mail, MapPin, Phone, Globe } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Logo from "../ui/Logo";

function SocialIcon({ label, children, href = "#" }) {
  return (
    <a
      href={href}
      aria-label={label}
      className="h-9 w-9 rounded-lg border border-night-700 flex items-center justify-center text-muted hover:text-gold-400 hover:border-gold-500/40 transition-colors"
      target="_blank"
      rel="noreferrer"
    >
      {children}
    </a>
  );
}

export default function Footer() {
  const { user } = useAuth();

  return (
    <footer className="border-t border-night-700 bg-night-900/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <Logo />
          <p className="mt-4 text-sm text-muted leading-relaxed max-w-xs">
            La billetterie officielle des passionnés du football marocain. Réservez, payez, entrez au stade.
          </p>
          <div className="flex items-center gap-3 mt-5">
            <SocialIcon label="Facebook" href="https://facebook.com">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.92 3.78-3.92 1.1 0 2.24.2 2.24.2v2.47H15.2c-1.24 0-1.63.78-1.63 1.58v1.88h2.78l-.44 2.91h-2.34V20A10 10 0 0 0 22 12.06Z"/></svg>
            </SocialIcon>
            <SocialIcon label="Instagram" href="https://instagram.com">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true"><path d="M7 2C4.24 2 2 4.24 2 7v10c0 2.76 2.24 5 5 5h10c2.76 0 5-2.24 5-5V7c0-2.76-2.24-5-5-5H7Zm0 2h10c1.66 0 3 1.34 3 3v10c0 1.66-1.34 3-3 3H7c-1.66 0-3-1.34-3-3V7c0-1.66 1.34-3 3-3Zm11 1.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2ZM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z"/></svg>
            </SocialIcon>
            <SocialIcon label="X" href="https://x.com">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </SocialIcon>
          </div>
        </div>

        <div>
          <h3 className="font-display font-bold italic text-white mb-4">Navigation</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link to="/" className="hover:text-gold-400 transition-colors">Accueil</Link></li>
            <li><Link to="/matches" className="hover:text-gold-400 transition-colors">Matchs</Link></li>
            <li><Link to="/my-tickets" className="hover:text-gold-400 transition-colors">Mes billets</Link></li>
            {!user && <li><Link to="/register" className="hover:text-gold-400 transition-colors">Créer un compte</Link></li>}
          </ul>
        </div>

        <div>
          <h3 className="font-display font-bold italic text-white mb-4">Espace</h3>
          <ul className="space-y-2 text-sm text-muted">
            {user ? (
              <>
                <li><Link to="/profile" className="hover:text-gold-400 transition-colors">Mon profil</Link></li>
                <li><Link to="/orders/my" className="hover:text-gold-400 transition-colors">Mes commandes</Link></li>
                <li><span className="text-gold-400/70">Supporter</span></li>
              </>
            ) : (
              <>
                <li><Link to="/login" className="hover:text-gold-400 transition-colors">Connexion</Link></li>
                <li><Link to="/register" className="hover:text-gold-400 transition-colors">Inscription</Link></li>
                <li><span className="text-muted/60">Supporter</span></li>
                <li><span className="text-muted/60">Administrateur</span></li>
              </>
            )}
          </ul>
        </div>

        <div>
          <h3 className="font-display font-bold italic text-white mb-4">Contact</h3>
          <ul className="space-y-3 text-sm text-muted">
            <li className="flex items-start gap-3"><MapPin size={16} className="text-gold-500 mt-0.5 shrink-0" /><span>Casablanca, Maroc</span></li>
            <li className="flex items-center gap-3"><Mail size={16} className="text-gold-500 shrink-0" /><span>contact@botolapass.ma</span></li>
            <li className="flex items-center gap-3"><Phone size={16} className="text-gold-500 shrink-0" /><span>+212 5 00 00 00 00</span></li>
            <li className="flex items-center gap-3"><Globe size={16} className="text-gold-500 shrink-0" /><span>www.botolapass.ma</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-night-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted">
          <p>© 2026 BotolaPass. Tous droits réservés.</p>
          <p className="text-muted/70">Projet académique — Billetterie football marocain</p>
        </div>
      </div>
    </footer>
  );
}
