import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Skeleton } from "../components/ui";

function Splash() {
  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 py-12" aria-busy="true" aria-label="Chargement">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}

/** Any signed-in user. */
export function RequireAuth() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Splash />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return <Outlet />;
}

export const homeFor = (user) => (user?.role === "ADMIN" ? "/admin" : user?.role === "CLUB" ? "/club" : "/");

function RequireRole({ role }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Splash />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (user.role !== role) return <Navigate to={homeFor(user)} replace />;
  return <Outlet />;
}

/** Signed-in super-admin only. */
export const RequireAdmin = () => <RequireRole role="ADMIN" />;
/** Signed-in club account only. */
export const RequireClub = () => <RequireRole role="CLUB" />;
