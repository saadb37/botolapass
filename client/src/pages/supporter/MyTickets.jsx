import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/client";
import Loader from "../../components/Loader";

export default function MyTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/tickets/my")
      .then((res) => setTickets(res.data.data))
      .catch((e) => setError(e.response?.data?.message || "Erreur de chargement"))
      .finally(() => setLoading(false));
  }, []);

  // group by match
  const groups = {};
  for (const t of tickets) {
    const key = String(t.match?._id || t.match);
    if (!groups[key]) groups[key] = { match: t.match, tickets: [] };
    groups[key].tickets.push(t);
  }
  const grouped = Object.values(groups);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Mes tickets</h1>
      {loading && <Loader />}
      {error && <div className="p-4 bg-red-50 text-red-700 rounded border border-red-200">{error}</div>}
      {!loading && !error && tickets.length === 0 && (
        <div className="p-8 text-center text-gray-500 bg-white rounded border">
          Aucun ticket. <Link to="/" className="text-green-700 underline">Voir les matchs</Link>
        </div>
      )}

      <div className="space-y-6">
        {grouped.map((g) => (
          <div key={g.match?._id} className="bg-white border rounded-lg p-5">
            <div className="mb-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-green-700">{g.match?.competition}</p>
              <h2 className="text-lg font-semibold">{g.match?.homeTeam} vs {g.match?.awayTeam}</h2>
              <p className="text-sm text-gray-600">{g.match?.stadium?.name} · {new Date(g.match?.kickoffAt).toLocaleString("fr-MA")}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {g.tickets.map((t) => (
                <Link key={t._id} to={`/tickets/${t._id}`} className="border rounded p-4 hover:bg-gray-50 block">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{t.zone?.name} · Siège {t.seat}</div>
                      <div className="text-sm text-gray-600">Porte: {t.gate || "-"}</div>
                      <div className="text-xs text-gray-500 mt-1">Statut: {t.status}</div>
                    </div>
                    <span className="text-green-700 text-sm font-medium">Voir QR &rarr;</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
