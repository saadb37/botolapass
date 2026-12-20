import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => { logout(); navigate("/"); };

  const linkCls = ({ isActive }) =>
    "px-3 py-2 rounded-md text-sm font-medium " + (isActive ? "bg-green-700 text-white" : "text-gray-700 hover:bg-green-50");

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="text-xl font-bold text-green-700">BotolaPass</Link>
        <nav className="flex items-center gap-1">
          <NavLink to="/" className={linkCls} end>Matches</NavLink>
          {user && <NavLink to="/my-tickets" className={linkCls}>Mes tickets</NavLink>}
          {user?.role === "ADMIN" && <NavLink to="/admin" className={linkCls}>Administration</NavLink>}
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <span className="text-sm text-gray-600 hidden sm:inline">Bonjour, {user.name.split(" ")[0]}</span>
              <button onClick={onLogout} className="px-3 py-2 text-sm rounded-md border border-gray-300 hover:bg-gray-50">Déconnexion</button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-3 py-2 text-sm rounded-md border border-gray-300 hover:bg-gray-50">Connexion</Link>
              <Link to="/register" className="px-3 py-2 text-sm rounded-md bg-green-700 text-white hover:bg-green-800">Inscription</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
