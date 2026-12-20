import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Button, ErrorNote, Field } from "../../components/ui";
import { errMsg } from "../../lib/api";
import AuthShell from "./AuthShell";

const PHONE = /^(\+212|0)[5-7]\d{8}$/;

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: "", email: "", phone: "", cin: "", password: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Créer un compte, BotolaPass";
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 3) e.name = "Saisis ton nom complet.";
    if (!form.phone.replace(/\s/g, "").match(PHONE)) e.phone = "Utilise un numéro marocain, par exemple +212612345678.";
    if (form.cin.trim().length < 4) e.cin = "Saisis le numéro de ta CIN.";
    if (form.password.length < 6) e.password = "Choisis au moins 6 caractères.";
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;
    setLoading(true);
    setError("");
    try {
      await register({ ...form, name: form.name.trim(), phone: form.phone.replace(/\s/g, ""), cin: form.cin.trim() });
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (err) {
      setError(errMsg(err, "Création du compte impossible. Réessaie."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Créer un compte"
      intro="Ton billet sera nominatif : utilise les informations de ta pièce d'identité."
      footer={<>Déjà inscrit ? <Link to="/login" state={location.state} className="font-semibold text-atlas-800 underline underline-offset-2">Se connecter</Link></>}
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Nom complet" autoComplete="name" value={form.name} onChange={set("name")} error={errors.name} />
        <Field label="Email" type="email" autoComplete="email" required value={form.email} onChange={set("email")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Téléphone" type="tel" autoComplete="tel" placeholder="+212612345678" value={form.phone} onChange={set("phone")} error={errors.phone} />
          <Field label="CIN" value={form.cin} onChange={set("cin")} error={errors.cin} />
        </div>
        <Field label="Mot de passe" type="password" autoComplete="new-password" value={form.password} onChange={set("password")} error={errors.password} hint="6 caractères minimum." />
        {error && <ErrorNote>{error}</ErrorNote>}
        <Button type="submit" size="lg" className="w-full" loading={loading}>Créer mon compte</Button>
      </form>
    </AuthShell>
  );
}
