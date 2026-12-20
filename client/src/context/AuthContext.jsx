import { createContext, useContext, useEffect, useState } from "react";
import { getStoredProfile, login as apiLogin, me, register as apiRegister } from "../api/auth";

const AuthContext = createContext(null);

function storedUser() {
  try { return JSON.parse(localStorage.getItem("user") || "null"); }
  catch { return null; }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(storedUser);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { setUser(null); setLoading(false); return; }
    me()
      .then((data) => {
        const hydrated = getStoredProfile(data.id, data);
        setUser(hydrated);
        localStorage.setItem("user", JSON.stringify(hydrated));
      })
      .catch(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (identifier, password) => {
    const data = await apiLogin(identifier, password);
    const hydrated = getStoredProfile(data.user.id, data.user);
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(hydrated));
    setUser(hydrated);
    return hydrated;
  };

  const register = async (payload) => {
    const data = await apiRegister(payload);
    const hydrated = getStoredProfile(data.user.id, data.user);
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(hydrated));
    setUser(hydrated);
    return hydrated;
  };

  const setCurrentUser = (data) => {
    setUser(data);
    localStorage.setItem("user", JSON.stringify(data));
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setCurrentUser, isAuth: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
