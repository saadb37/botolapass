import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "../components/Logo";
import Icon from "../components/Icon";
import { Button } from "../components/ui";
import { initials } from "../lib/format";
import { cx } from "../lib/cx";

const navCls = ({ isActive }) =>
  cx(
    "relative px-1 py-2 font-semibold transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[3px] after:bg-flood-400 after:transition-transform",
    isActive ? "text-white after:scale-x-100" : "text-white/75 after:scale-x-0 hover:text-white"
  );

function AccountMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const item = "flex w-full items-center gap-3 px-4 py-2.5 text-left text-[15px] text-ink hover:bg-atlas-50";

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="on-dark flex h-11 items-center gap-2.5 rounded-sm pl-1 pr-2 text-white hover:bg-white/10"
      >
        <span className="grid size-9 place-items-center rounded-full bg-flood-400 font-display text-lg font-extrabold text-atlas-950">
          {initials(user.name)}
        </span>
        <span className="hidden max-w-32 truncate font-semibold sm:block">{user.name.split(" ")[0]}</span>
        <Icon name="chevron-down" size={16} className={cx("transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-40 mt-2 w-60 overflow-hidden rounded-sm border border-line bg-white shadow-lift">
          <div className="border-b border-line px-4 py-3">
            <p className="truncate font-semibold text-ink">{user.name}</p>
            <p className="truncate text-sm text-muted">{user.email}</p>
          </div>
          <Link role="menuitem" to="/my-tickets" className={item} onClick={() => setOpen(false)}>
            <Icon name="ticket" size={18} /> Mes billets
          </Link>
          <Link role="menuitem" to="/account" className={item} onClick={() => setOpen(false)}>
            <Icon name="user" size={18} /> Mon compte
          </Link>
          {user.role === "ADMIN" && (
            <Link role="menuitem" to="/admin" className={item} onClick={() => setOpen(false)}>
              <Icon name="dashboard" size={18} /> Espace administrateur
            </Link>
          )}
          <button role="menuitem" type="button" className={cx(item, "border-t border-line text-flag-700")} onClick={onLogout}>
            <Icon name="logout" size={18} /> Se déconnecter
          </button>
        </div>
      )}
    </div>
  );
}

export default function SiteHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => setMobileOpen(false), [pathname]);

  const onLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="on-dark no-print sticky top-0 z-30 bg-atlas-900 text-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        <div className="flex items-center gap-10">
          <Logo />
          <nav aria-label="Navigation principale" className="hidden items-center gap-7 md:flex">
            <NavLink to="/matches" className={navCls}>
              Matchs
            </NavLink>
            {user && (
              <NavLink to="/my-tickets" className={navCls}>
                Mes billets
              </NavLink>
            )}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <AccountMenu user={user} onLogout={onLogout} />
          ) : (
            <>
              <Button to="/login" variant="onDark" size="sm">
                Connexion
              </Button>
              <Button to="/register" variant="primary" size="sm">
                Créer un compte
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="on-dark -mr-2 rounded-sm p-2 hover:bg-white/10 md:hidden"
          onClick={() => setMobileOpen((o) => !o)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
        >
          <Icon name={mobileOpen ? "x" : "menu"} size={24} />
        </button>
      </div>
      <div className="scarf" aria-hidden="true" />

      {mobileOpen && (
        <nav id="mobile-nav" aria-label="Menu mobile" className="border-t border-white/10 bg-atlas-900 px-4 pb-5 pt-3 md:hidden">
          <div className="flex flex-col">
            <NavLink to="/matches" className="py-3 text-lg font-semibold text-white">
              Matchs
            </NavLink>
            {user && (
              <>
                <NavLink to="/my-tickets" className="py-3 text-lg font-semibold text-white">
                  Mes billets
                </NavLink>
                <NavLink to="/account" className="py-3 text-lg font-semibold text-white">
                  Mon compte
                </NavLink>
                {user.role === "ADMIN" && (
                  <NavLink to="/admin" className="py-3 text-lg font-semibold text-white">
                    Espace administrateur
                  </NavLink>
                )}
              </>
            )}
          </div>
          <div className="mt-3 flex gap-3 border-t border-white/10 pt-4">
            {user ? (
              <Button variant="onDark" icon="logout" onClick={onLogout} className="w-full">
                Se déconnecter
              </Button>
            ) : (
              <>
                <Button to="/login" variant="onDark" className="flex-1">
                  Connexion
                </Button>
                <Button to="/register" className="flex-1">
                  Créer un compte
                </Button>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
