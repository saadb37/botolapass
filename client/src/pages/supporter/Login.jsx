import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Button, ErrorNote, Field } from "../../components/ui";
import { errMsg } from "../../lib/api";
import AuthShell from "./AuthShell";
import { homeFor } from "../../routes/guards";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname;
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Connexion, BotolaPass";
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const user = await login(form.identifier.trim(), form.password);
      navigate(from || homeFor(user), { replace: true });
    } catch (err) {
      setError(errMsg(err, "Connexion impossible. Réessaie."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Connexion"
      intro="Retrouve tes billets et réserve ta prochaine place."
      footer={<>Pas encore de compte ? <Link to="/register" state={location.state} className="font-semibold text-gold-300 underline underline-offset-2">Créer un compte</Link></>}
    >
      <form onSubmit={submit} className="space-y-4" noValidate={false}>
        <Field label="Email, téléphone ou CIN" autoComplete="username" required value={form.identifier} onChange={(e) => setForm({ ...form, identifier: e.target.value })} />
        <Field label="Mot de passe" type="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {error && <ErrorNote>{error}</ErrorNote>}
        <Button type="submit" size="lg" className="w-full" loading={loading}>Se connecter</Button>
      </form>
    </AuthShell>
  );
}
