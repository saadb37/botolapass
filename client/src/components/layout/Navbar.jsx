import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X, LogOut, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Logo from "../ui/Logo";
import Button from "../ui/Button";

const navLink = ({ isActive }) =>
  `px-3 py-2 text-sm font-medium transition-colors ${isActive ? "text-gold-400" : "text-muted hover:text-white"}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => { setOpen(false); }, [location]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-50 border-b transition-all duration-300 ${scrolled ? "bg-night-950/90 backdrop-blur-md border-night-700/80 shadow-night" : "bg-night-950/60 backdrop-blur-sm border-transparent"}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
        <Link to="/" aria-label="BotolaPass accueil" className="shrink-0">
          <Logo markClassName="h-10 w-10" />
        </Link>

        <nav className="hidden md:flex items-center gap-1" aria-label="Navigation principale">
          <NavLink to="/" end className={navLink}>Accueil</NavLink>
          <NavLink to="/matches" className={navLink}>Matchs</NavLink>
          {user && <NavLink to="/my-tickets" className={navLink}>Mes billets</NavLink>}
          {user?.role === "ADMIN" && <NavLink to="/admin" className={navLink}>Administration</NavLink>}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <span className="text-sm text-muted inline-flex items-center gap-2">
                <User size={16} className="text-gold-400" /> {user.name?.split(" ")[0]}
              </span>
              <Button variant="secondary" size="sm" onClick={() => { logout(); }}>
                <LogOut size={16} /> Déconnexion
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" to="/login">Connexion</Button>
              <Button variant="primary" size="sm" to="/register">Créer un compte</Button>
            </>
          )}
        </div>

        <button
          className="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-lg text-white hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-night-700 bg-night-950/95 backdrop-blur-md">
          <nav className="px-4 py-4 flex flex-col gap-1" aria-label="Navigation mobile">
            <NavLink to="/" end className={navLink}>Accueil</NavLink>
            <NavLink to="/matches" className={navLink}>Matchs</NavLink>
            {user && <NavLink to="/my-tickets" className={navLink}>Mes billets</NavLink>}
            {user?.role === "ADMIN" && <NavLink to="/admin" className={navLink}>Administration</NavLink>}
            <div className="border-t border-night-700 mt-3 pt-4 flex flex-col gap-2">
              {user ? (
                <>
                  <p className="text-sm text-muted px-3 pb-1">Connecté : {user.name}</p>
                  <Button variant="secondary" size="sm" onClick={() => { logout(); setOpen(false); }}>Déconnexion</Button>
                </>
              ) : (
                <>
                  <Button variant="secondary" size="sm" to="/login">Connexion</Button>
                  <Button variant="primary" size="sm" to="/register">Créer un compte</Button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
