import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/client";
import Loader from "../../components/Loader";
import { useAuth } from "../../context/AuthContext";

function StadiumMap({ zones, selectedZoneId, onSelect }) {
  // simple visual map: Nord (top), Centrale (middle), Sud (bottom)
  const byName = (n) => zones.find((z) => z.name.toLowerCase() === n.toLowerCase());
  const nord = byName("Nord") || zones[0];
  const centrale = byName("Centrale") || zones[2] || zones[1];
  const sud = byName("Sud") || zones[1];

  const block = (zone, label, y) => {
    if (!zone) return null;
    const selected = selectedZoneId === zone._id;
    const soldOut = zone.remaining <= 0;
    const fill = soldOut ? "#e5e7eb" : selected ? "#15803d" : "#d1fae5";
    const stroke = selected ? "#166534" : "#86efac";
    const text = selected ? "#ffffff" : "#14532d";
    return (
      <g onClick={() => !soldOut && onSelect(zone)} style={{ cursor: soldOut ? "not-allowed" : "pointer" }}>
        <rect x="60" y={y} rx="10" width="280" height="70" fill={fill} stroke={stroke} strokeWidth="2" />
        <text x="200" y={y + 28} textAnchor="middle" fontSize="16" fontWeight="700" fill={text}>{label}</text>
        <text x="200" y={y + 50} textAnchor="middle" fontSize="12" fill={text}>
          {soldOut ? "Complet" : `${zone.priceMAD} MAD · ${zone.remaining} places`}
        </text>
      </g>
    );
  };

  return (
    <div className="bg-white border rounded-lg p-4">
      <h3 className="font-semibold mb-3">Plan du stade (cliquer une zone)</h3>
      <svg viewBox="0 0 400 260" className="w-full max-w-md mx-auto">
        <rect x="40" y="10" width="320" height="240" rx="16" fill="#f9fafb" stroke="#d1d5db" />
        <rect x="150" y="100" width="100" height="60" rx="6" fill="#bbf7d0" stroke="#4ade80" />
        <text x="200" y="135" textAnchor="middle" fontSize="12" fill="#166534">Pelouse</text>
        {block(nord, "Tribune Nord", 20)}
        {block(centrale, "Tribune Centrale", 95)}
        {block(sud, "Tribune Sud", 170)}
      </svg>
      <p className="text-xs text-gray-500 mt-2 text-center">Tribune Centrale / Nord / Sud — sélection interactive</p>
    </div>
  );
}

export default function MatchDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedZone, setSelectedZone] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState("");

  useEffect(() => {
    api.get(`/matches/${id}`)
      .then((res) => setMatch(res.data.data))
      .catch((e) => setError(e.response?.data?.message || "Erreur de chargement"))
      .finally(() => setLoading(false));
  }, [id]);

  const submit = async () => {
    if (!user) { navigate("/login", { state: { from: { pathname: `/matches/${id}` } } }); return; }
    if (!selectedZone) { setOrderError("Choisis une zone."); return; }
    setSubmitting(true); setOrderError("");
    try {
      const res = await api.post("/orders", { matchId: match._id, zoneId: selectedZone._id, quantity });
      const order = res.data.data.order;
      navigate(`/checkout/${order._id}`);
    } catch (e) {
      setOrderError(e.response?.data?.message || "Erreur lors de la commande");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader />;
  if (error) return <div className="max-w-4xl mx-auto p-4 mt-6 bg-red-50 text-red-700 rounded border">{error}</div>;
  if (!match) return null;

  const total = selectedZone ? selectedZone.priceMAD * quantity : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="text-sm text-gray-600 hover:underline mb-4">&larr; Retour</button>
      <div className="bg-white border rounded-lg p-6 mb-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-green-700">{match.competition}</p>
        <h1 className="text-2xl font-bold mt-1">{match.homeTeam} <span className="text-gray-400">vs</span> {match.awayTeam}</h1>
        <p className="text-gray-600 mt-2">{match.stadium?.name} · {match.stadium?.city}</p>
        <p className="text-gray-600">{new Date(match.kickoffAt).toLocaleString("fr-MA")}</p>
        <p className="mt-2"><span className="inline-block px-2 py-1 text-xs rounded bg-gray-100">{match.status}</span></p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <StadiumMap zones={match.zones || []} selectedZoneId={selectedZone?._id} onSelect={setSelectedZone} />

        <div className="bg-white border rounded-lg p-6">
          <h3 className="font-semibold mb-4">Réservation</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-gray-700 mb-1">Zone sélectionnée</label>
              <div className="border rounded px-3 py-2 bg-gray-50">
                {selectedZone ? `${selectedZone.name} — ${selectedZone.priceMAD} MAD (${selectedZone.remaining} places restantes)` : "Aucune (clique sur le plan)"}
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-1">Quantité (1-4)</label>
              <select className="border rounded px-3 py-2 w-full" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))}>
                {[1,2,3,4].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div className="border-t pt-3 flex items-center justify-between">
              <span className="text-gray-700">Total</span>
              <span className="text-2xl font-bold text-green-700">{total} MAD</span>
            </div>
            {orderError && <div className="p-3 bg-red-50 text-red-700 rounded border border-red-200 text-sm">{orderError}</div>}
            <button onClick={submit} disabled={submitting || !selectedZone}
              className="w-full bg-green-700 text-white rounded px-4 py-3 font-medium hover:bg-green-800 disabled:opacity-50">
              {submitting ? "Création..." : "Réserver & payer (CTM)"}
            </button>
            <p className="text-xs text-gray-500">Le prix est calculé côté serveur. Commande en attente 15 min.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
