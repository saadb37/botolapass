import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const navItems = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/stadiums", label: "Stades & Zones" },
  { to: "/admin/matches", label: "Matchs" },
  { to: "/admin/orders", label: "Commandes" },
  { to: "/admin/users", label: "Utilisateurs" },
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
    "block px-3 py-2.5 rounded-lg text-sm font-medium transition " +
    (isActive ? "bg-green-700 text-white" : "text-gray-700 hover:bg-green-50 hover:text-green-800");

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="bg-white border-b md:border-b-0 md:border-r border-gray-200 md:w-64 shrink-0">
        <div className="h-16 px-4 border-b border-gray-200 flex items-center justify-between">
          <Link to="/admin" className="text-lg font-bold text-green-700">
            BotolaPass <span className="text-xs font-semibold uppercase px-1.5 py-0.5 bg-green-100 text-green-800 rounded">Admin</span>
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="md:hidden px-2.5 py-1.5 text-sm border rounded-md text-gray-700"
          >
            {menuOpen ? "Fermer" : "Menu"}
          </button>
        </div>

        <nav className={`p-3 space-y-1 ${menuOpen ? "block" : "hidden"} md:block`}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={linkCls}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-4 mt-4 border-t border-gray-200 space-y-1">
            <Link
              to="/"
              className="block px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100"
            >
              ← Espace Supporter
            </Link>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-gray-200 px-4 sm:px-6 flex items-center justify-between">
          <div className="text-sm text-gray-500">
            Espace Administrateur
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-700 hidden sm:inline">
              {user?.name} ({user?.email})
            </span>
            <button
              onClick={onLogout}
              className="px-3 py-1.5 text-sm rounded-md border border-gray-300 hover:bg-gray-50"
            >
              Déconnexion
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
