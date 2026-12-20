import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Logo from "../../components/ui/Logo";

export default function Login() {
  const { login, isAuth } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const returnTo = params.get("returnTo");
  const nextPath = returnTo && returnTo.startsWith("/") ? returnTo : "/matches";

  if (isAuth) return <Navigate to={nextPath} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      await login(form.identifier.trim(), form.password);
      navigate(nextPath, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Identifiants incorrects. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block mb-6"><Logo markClassName="h-12 w-12" /></Link>
          <h1 className="font-display font-extrabold italic text-3xl text-white">Connexion</h1>
          <p className="text-muted mt-2">Accédez à votre espace supporter.</p>
        </div>
        <Card className="p-6 sm:p-8">
          <form onSubmit={submit} className="space-y-5">
            <Input label="Email, téléphone ou CIN" name="identifier" value={form.identifier} onChange={(e) => setForm({ ...form, identifier: e.target.value })} placeholder="yassine@example.com / 06... / AB123456" required autoComplete="username" />
            <div className="relative">
              <Input label="Mot de passe" name="password" type={showPwd ? "text" : "password"} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required autoComplete="current-password" />
              <button type="button" onClick={() => setShowPwd((v) => !v)} aria-label={showPwd ? "Masquer le mot de passe" : "Afficher le mot de passe"} className="absolute right-3 top-[38px] text-muted hover:text-white">
                {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {error && <div className="p-3 bg-danger/10 text-danger rounded-xl border border-danger/30 text-sm" role="alert">{error}</div>}
            <Button type="submit" disabled={loading} className="w-full" size="lg"><LogIn size={18} /> {loading ? "Connexion..." : "Se connecter"}</Button>
          </form>
          <p className="text-sm text-muted mt-6 text-center">Pas encore de compte ? <Link to="/register" className="text-gold-400 hover:text-gold-300 font-medium">Créer un compte</Link></p>
        </Card>
      </div>
    </div>
  );
}
