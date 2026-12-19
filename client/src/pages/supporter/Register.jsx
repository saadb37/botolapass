import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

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
      setError(err.response?.data?.message || "Inscription échouée");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white border rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-1">Inscription</h1>
        <p className="text-sm text-gray-600 mb-6">Crée ton compte supporter.</p>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Nom complet</label>
            <input className="w-full border rounded px-3 py-2" value={form.name} onChange={set("name")} required />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Email</label>
            <input type="email" className="w-full border rounded px-3 py-2" value={form.email} onChange={set("email")} required />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Téléphone</label>
            <input className="w-full border rounded px-3 py-2" value={form.phone} onChange={set("phone")} required />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">CIN</label>
            <input className="w-full border rounded px-3 py-2" value={form.cin} onChange={set("cin")} required />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Mot de passe</label>
            <input type="password" className="w-full border rounded px-3 py-2" value={form.password} onChange={set("password")} required minLength={6} />
          </div>
          {error && <div className="p-3 bg-red-50 text-red-700 rounded border border-red-200 text-sm">{error}</div>}
          <button disabled={loading} className="w-full bg-green-700 text-white rounded px-4 py-2 hover:bg-green-800 disabled:opacity-50">
            {loading ? "Création..." : "Créer mon compte"}
          </button>
        </form>
        <p className="text-sm text-gray-600 mt-4">Déjà un compte ? <Link to="/login" className="text-green-700 underline">Se connecter</Link></p>
      </div>
    </div>
  );
}
