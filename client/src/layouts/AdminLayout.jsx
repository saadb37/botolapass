import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "../components/Logo";
import Icon from "../components/Icon";
import { cx } from "../lib/cx";
import { SpaceContext, useSpace } from "../lib/space";

const NAVS = {
  admin: [
    ["/admin", "Tableau de bord", "dashboard", true],
    ["/admin/clubs", "Clubs", "shield"],
    ["/admin/matches", "Matchs", "calendar"],
    ["/admin/orders", "Commandes", "receipt"],
    ["/admin/users", "Supporters", "users"],
  ],
  club: [
    ["/club", "Tableau de bord", "dashboard", true],
    ["/club/matches", "Mes matchs", "calendar"],
    ["/club/stadium", "Mon stade", "stadium"],
    ["/club/orders", "Commandes", "receipt"],
    ["/club/customers", "Clients", "users"],
  ],
};

function Nav({ onNavigate }) {
  const { isClub } = useSpace();
  const NAV = NAVS[isClub ? "club" : "admin"];
  return (
    <nav aria-label="Administration" className="space-y-1">
      {NAV.map(([to, label, icon, end]) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cx(
              "flex items-center gap-3 rounded-md border-l-4 px-3 py-2.5 font-semibold transition-all duration-200 hover:translate-x-0.5",
              isActive ? "border-gold-400 bg-gold-400/12 text-gold-200" : "border-transparent text-white/70 hover:bg-white/8 hover:text-white"
            )
          }
        >
          <Icon name={icon} size={20} /> {label}
        </NavLink>
      ))}
    </nav>
  );
}

function SidebarBody({ onNavigate }) {
  const { user, logout } = useAuth();
  const { base, isClub } = useSpace();
  const navigate = useNavigate();
  return (
    <div className="flex h-full flex-col text-white">
      <div className="px-5 pb-6 pt-6">
        <Logo to={base} wordClass="text-[1.45rem]" size={32} />
        <p className="mt-2 text-sm text-gold-300/80">{isClub ? `Espace club, ${user?.club?.name || ""}` : "Espace administrateur"}</p>
      </div>
      <div className="flex-1 px-3"><Nav onNavigate={onNavigate} /></div>
      <div className="space-y-1 border-t border-white/10 p-4">
        <p className="truncate font-semibold">{user?.name}</p>
        <p className="truncate text-sm text-white/60">{user?.email}</p>
        <div className="flex gap-2 pt-3">
          <NavLink to="/" className="flex h-9 flex-1 items-center justify-center gap-2 rounded-md border border-white/25 text-sm font-semibold transition-colors hover:border-gold-400/60 hover:bg-gold-400/10">
            <Icon name="home" size={16} /> Voir le site
          </NavLink>
          <button type="button" onClick={() => { logout(); navigate("/"); }} className="flex h-9 items-center justify-center rounded-md border border-white/25 px-3 transition-colors hover:border-red-400/60 hover:bg-red-500/10" aria-label="Se déconnecter">
            <Icon name="logout" size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout({ space = "admin" }) {
  const ctx = { base: `/${space}`, isClub: space === "club" };
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <SpaceContext.Provider value={ctx}>
    <div className="min-h-screen bg-mist lg:pl-64">
      <a href="#admin-main" className="skip-link">Aller au contenu</a>
      <aside className="zellige fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/8 bg-navy-800 lg:block"><SidebarBody /></aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-navy-800/90 px-4 text-white backdrop-blur-lg lg:hidden">
        <Logo to={ctx.base} size={28} wordClass="text-[1.3rem]" />
        <button type="button" onClick={() => setOpen(true)} className="-mr-2 rounded-md p-2 hover:bg-white/10" aria-label="Ouvrir le menu" aria-expanded={open}>
          <Icon name="menu" size={24} />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-navy-950/75 backdrop-blur-sm" onClick={() => setOpen(false)} aria-hidden="true" />
          <aside className="zellige ticket-in relative h-full w-72 max-w-[85vw] bg-navy-800" role="dialog" aria-modal="true" aria-label="Menu d'administration">
            <button type="button" onClick={() => setOpen(false)} className="absolute right-3 top-3 rounded-md p-2 text-white hover:bg-white/10" aria-label="Fermer le menu"><Icon name="x" size={22} /></button>
            <SidebarBody onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <main id="admin-main" key={pathname} className="page-in mx-auto max-w-[1400px] px-4 py-8 sm:px-8">
        <Outlet />
      </main>
    </div>
    </SpaceContext.Provider>
  );
}
