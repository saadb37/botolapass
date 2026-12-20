import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, Building2, CalendarDays, ReceiptText, Users, LogOut, Menu, X, ArrowLeft } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Logo from "../../components/ui/Logo";

const navItems = [
  { to: "/admin", label: "Tableau de bord", icon: LayoutDashboard, end: true },
  { to: "/admin/stadiums", label: "Stades & Zones", icon: Building2 },
  { to: "/admin/matches", label: "Matchs", icon: CalendarDays },
  { to: "/admin/orders", label: "Commandes", icon: ReceiptText },
  { to: "/admin/users", label: "Utilisateurs", icon: Users },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const onLogout = () => {
    logout();
    navigate("/login");
  };

  const linkCls = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
      isActive
        ? "bg-gold-500/15 text-gold-400 border border-gold-500/30"
        : "text-muted border border-transparent hover:bg-night-800 hover:text-white"
    }`;

  return (
    <div className="min-h-screen bg-night-950 text-white flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-night-700 bg-night-900/70">
        <div className="h-18 px-4 border-b border-night-700 flex items-center justify-between gap-3">
          <Link to="/admin" aria-label="BotolaPass administration">
            <Logo markClassName="h-9 w-9" />
          </Link>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-gold-500/15 text-gold-400 border border-gold-500/30">
            Admin
          </span>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="lg:hidden inline-flex items-center justify-center h-9 w-9 rounded-lg text-white hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
            aria-label={menuOpen ? "Fermer le menu admin" : "Ouvrir le menu admin"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className={`p-3 space-y-1 ${menuOpen ? "block" : "hidden"} lg:block`} aria-label="Navigation administration">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={linkCls}
                onClick={() => setMenuOpen(false)}
              >
                <Icon size={17} /> {item.label}
              </NavLink>
            );
          })}

          <div className="pt-4 mt-4 border-t border-night-700">
            <Link
              to="/"
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-muted hover:bg-night-800 hover:text-gold-400 transition-colors"
            >
              <ArrowLeft size={16} /> Espace Supporter
            </Link>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-danger/90 hover:bg-danger/10 transition-colors"
          >
            <LogOut size={16} /> Déconnexion
          </button>
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-18 border-b border-night-700 bg-night-950/80 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4">
          <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-gold-400">
            Espace Administrateur
          </p>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted hidden sm:inline">
              {user?.name} <span className="text-muted/60">({user?.email})</span>
            </span>
            <button
              onClick={onLogout}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg border border-night-700 text-muted hover:text-white hover:border-gold-500/40 transition-colors"
            >
              <LogOut size={15} /> Déconnexion
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
