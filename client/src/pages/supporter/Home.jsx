import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/client";
import Loader from "../../components/Loader";

export default function Home() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ team: "", city: "", competition: "" });

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (filters.team) params.team = filters.team;
      if (filters.city) params.city = filters.city;
      if (filters.competition) params.competition = filters.competition;
      const res = await api.get("/matches", { params });
      setMatches(res.data.data);
    } catch (e) {
      setError(e.response?.data?.message || "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const onSubmit = (e) => { e.preventDefault(); load(); };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Catalogue des matchs</h1>
        <p className="text-gray-600 mt-1">Choisis ton match, ta zone, et achète ton ticket.</p>
      </div>

      <form onSubmit={onSubmit} className="bg-white border rounded-lg p-4 mb-6 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input className="border rounded px-3 py-2" placeholder="Équipe" value={filters.team} onChange={(e) => setFilters({ ...filters, team: e.target.value })} />
        <input className="border rounded px-3 py-2" placeholder="Ville" value={filters.city} onChange={(e) => setFilters({ ...filters, city: e.target.value })} />
        <input className="border rounded px-3 py-2" placeholder="Compétition" value={filters.competition} onChange={(e) => setFilters({ ...filters, competition: e.target.value })} />
        <button className="bg-green-700 text-white rounded px-4 py-2 hover:bg-green-800">Filtrer</button>
      </form>

      {loading && <Loader />}
      {error && <div className="p-4 bg-red-50 text-red-700 rounded border border-red-200">{error}</div>}
      {!loading && !error && matches.length === 0 && (
        <div className="p-8 text-center text-gray-500 bg-white rounded border">Aucun match trouvé.</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {matches.map((m) => (
          <Link key={m._id} to={`/matches/${m._id}`} className="bg-white border rounded-lg p-5 hover:shadow-sm transition block">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wide text-green-700">{m.competition}</span>
              <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-700">{m.status}</span>
            </div>
            <h2 className="text-lg font-semibold text-gray-900">{m.homeTeam} <span className="text-gray-400">vs</span> {m.awayTeam}</h2>
            <p className="text-sm text-gray-600 mt-2">{m.stadium?.name} · {m.stadium?.city}</p>
            <p className="text-sm text-gray-600">{new Date(m.kickoffAt).toLocaleString("fr-MA")}</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm text-gray-500">À partir de</span>
              <span className="text-lg font-bold text-green-700">{m.minPriceMAD} MAD</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
