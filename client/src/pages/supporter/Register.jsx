import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Logo from "../../components/ui/Logo";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", cin: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      await register(form);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Inscription échouée. Vérifiez vos informations.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block mb-6"><Logo markClassName="h-12 w-12" /></Link>
          <h1 className="font-display font-extrabold italic text-3xl text-white">Créer un compte</h1>
          <p className="text-muted mt-2">Rejoignez la communauté BotolaPass.</p>
        </div>
        <Card className="p-6 sm:p-8">
          <form onSubmit={submit} className="space-y-4">
            <Input label="Nom complet" name="name" value={form.name} onChange={set("name")} placeholder="Votre nom" required autoComplete="name" />
            <Input label="Email" name="email" type="email" value={form.email} onChange={set("email")} placeholder="vous@exemple.com" required autoComplete="email" />
            <Input label="Téléphone" name="phone" value={form.phone} onChange={set("phone")} placeholder="06XXXXXXXX" required autoComplete="tel" />
            <Input label="CIN" name="cin" value={form.cin} onChange={set("cin")} placeholder="AA000000" required />
            <Input label="Mot de passe" name="password" type="password" value={form.password} onChange={set("password")} placeholder="Minimum 6 caractères" required minLength={6} autoComplete="new-password" />
            {error && <div className="p-3 bg-danger/10 text-danger rounded-xl border border-danger/30 text-sm">{error}</div>}
            <Button type="submit" disabled={loading} className="w-full" size="lg">
              <UserPlus size={18} /> {loading ? "Création du compte..." : "Créer mon compte"}
            </Button>
          </form>
          <p className="text-sm text-muted mt-6 text-center">
            Déjà un compte ? <Link to="/login" className="text-gold-400 hover:text-gold-300 font-medium">Se connecter</Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
