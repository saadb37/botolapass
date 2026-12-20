import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Eye, EyeOff, UserPlus } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Logo from "../../components/ui/Logo";
import { isValidCin, isValidEmail, isValidPhoneMA, passwordStrength } from "../../utils/format";

const EMPTY = { name: "", email: "", phone: "", cin: "", password: "", confirm: "" };

export default function Register() {
  const { register, isAuth } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isAuth) return <Navigate to="/matches" replace />;

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setServerErrors((s) => ({ ...s, [k]: undefined })); };
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));

  const errors = {
    name: form.name.trim().length < 2 ? "Nom complet requis" : "",
    email: !isValidEmail(form.email) ? "Email invalide" : "",
    phone: !isValidPhoneMA(form.phone) ? "Numéro marocain invalide (06/07 ou +212)" : "",
    cin: !isValidCin(form.cin) ? "CIN invalide (ex: AB123456)" : "",
    password: form.password.length < 6 ? "6 caractères minimum" : "",
    confirm: form.password !== form.confirm ? "Les mots de passe ne correspondent pas" : "",
  };
  const strength = passwordStrength(form.password);

  const submit = async (e) => {
    e.preventDefault();
    setTouched(Object.keys(EMPTY).reduce((a, k) => ({ ...a, [k]: true }), {}));
    if (Object.values(errors).some(Boolean)) return;
    setLoading(true); setError(""); setServerErrors({});
    try {
      await register({ name: form.name, email: form.email, phone: form.phone, cin: form.cin.toUpperCase(), password: form.password });
      navigate("/matches", { replace: true });
    } catch (err) {
      const payload = err.response?.data;
      const field = payload?.errors?.[0]?.field;
      if (field && ["email", "phone", "cin"].includes(field)) setServerErrors({ [field]: payload.errors[0].message });
      setError(payload?.message || "Inscription échouée. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  const fieldError = (k) => (touched[k] && errors[k]) || serverErrors[k];

  return (
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block mb-6"><Logo markClassName="h-12 w-12" /></Link>
          <h1 className="font-display font-extrabold italic text-3xl text-white">Créer un compte</h1>
          <p className="text-muted mt-2">Rejoignez la communauté BotolaPass.</p>
        </div>
        <Card className="p-6 sm:p-8">
          <form onSubmit={submit} noValidate className="space-y-4">
            <Input label="Nom complet" name="name" value={form.name} onChange={set("name")} onBlur={blur("name")} error={fieldError("name")} required autoComplete="name" />
            <Input label="Email" name="email" type="email" value={form.email} onChange={set("email")} onBlur={blur("email")} error={fieldError("email")} required autoComplete="email" />
            <Input label="Téléphone (Maroc)" name="phone" value={form.phone} onChange={set("phone")} onBlur={blur("phone")} error={fieldError("phone")} placeholder="06XXXXXXXX ou +2126XXXXXXXX" required autoComplete="tel" />
            <Input label="CIN" name="cin" value={form.cin} onChange={set("cin")} onBlur={blur("cin")} error={fieldError("cin")} placeholder="AB123456" required />
            <div className="relative">
              <Input label="Mot de passe" name="password" type={showPwd ? "text" : "password"} value={form.password} onChange={set("password")} onBlur={blur("password")} error={fieldError("password")} required minLength={6} autoComplete="new-password" />
              <button type="button" onClick={() => setShowPwd((v) => !v)} aria-label={showPwd ? "Masquer le mot de passe" : "Afficher le mot de passe"} className="absolute right-3 top-[38px] text-muted hover:text-white">
                {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted">
              <span className="h-1.5 flex-1 rounded-full bg-night-700 overflow-hidden">
                <span className={`block h-full transition-all ${strength.score <= 1 ? "bg-danger" : strength.score === 2 ? "bg-warning" : "bg-emerald-500"}`} style={{ width: `${(strength.score / 4) * 100}%` }} />
              </span>
              {form.password && <span>{strength.label}</span>}
            </div>
            <Input label="Confirmation du mot de passe" name="confirm" type={showPwd ? "text" : "password"} value={form.confirm} onChange={set("confirm")} onBlur={blur("confirm")} error={fieldError("confirm")} required autoComplete="new-password" />
            {error && <div className="p-3 bg-danger/10 text-danger rounded-xl border border-danger/30 text-sm" role="alert">{error}</div>}
            <Button type="submit" disabled={loading} className="w-full" size="lg">
              <UserPlus size={18} /> {loading ? "Création du compte..." : "Créer mon compte"}
            </Button>
          </form>
          <p className="text-sm text-muted mt-6 text-center">Déjà un compte ? <Link to="/login" className="text-gold-400 hover:text-gold-300 font-medium">Se connecter</Link></p>
        </Card>
      </div>
    </div>
  );
}
