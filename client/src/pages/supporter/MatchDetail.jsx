import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, Calendar, MapPin, Minus, Plus, Ticket } from "lucide-react";
import api from "../../api/client";
import Loader from "../../components/ui/Loader";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { useAuth } from "../../context/AuthContext";

function StadiumMap({ zones, selectedZoneId, onSelect }) {
  const byName = (n) => zones.find((z) => z.name.toLowerCase().includes(n.toLowerCase()));
  const nord = byName("nord") || zones[0];
  const centrale = byName("central") || zones[2] || zones[1];
  const sud = byName("sud") || zones[1] || zones[2];

  const block = (zone, label, y) => {
    if (!zone) return null;
    const selected = selectedZoneId === zone._id;
    const soldOut = zone.remaining <= 0;
    const fill = soldOut ? "#152333" : selected ? "#D4A94F" : "#13283a";
    const stroke = soldOut ? "#2a3442" : selected ? "#F1D98A" : "#1F9D6B";
    const text = selected ? "#0A131D" : soldOut ? "#6b7a8a" : "#FFFFFF";
    const sub = selected ? "#0A131D" : soldOut ? "#6b7a8a" : "#9FB0C3";
    return (
      <g
        onClick={() => !soldOut && onSelect(zone)}
        onKeyDown={(e) => { if (!soldOut && (e.key === "Enter" || e.key === " ")) onSelect(zone); }}
        tabIndex={soldOut ? -1 : 0}
        role="button"
        aria-label={`${label}, ${zone.priceMAD} dirhams, ${zone.remaining} places restantes`}
        aria-pressed={selected}
        style={{ cursor: soldOut ? "not-allowed" : "pointer" }}
      >
        <rect x="55" y={y} rx="12" width="290" height="72" fill={fill} stroke={stroke} strokeWidth={selected ? "2.5" : "1.5"} />
        <text x="200" y={y + 30} textAnchor="middle" fontSize="16" fontWeight="700" fontFamily="Poppins, sans-serif" fill={text} fontStyle="italic">{label}</text>
        <text x="200" y={y + 52} textAnchor="middle" fontSize="12" fontFamily="Inter, sans-serif" fill={sub}>
          {soldOut ? "Complet" : `${zone.priceMAD} DH · ${zone.remaining} places`}
        </text>
      </g>
    );
  };

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h3 className="font-display font-bold italic text-lg text-white">Plan du stade</h3>
        <span className="text-xs text-muted">Cliquez sur une zone</span>
      </div>
      <div className="bg-night-900/70 rounded-xl border border-night-700 p-3">
        <svg viewBox="0 0 400 290" className="w-full max-w-md mx-auto">
          <defs>
            <linearGradient id="pitchG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#153d2e" />
              <stop offset="100%" stopColor="#0f2a22" />
            </linearGradient>
          </defs>
          <rect x="35" y="10" width="330" height="270" rx="20" fill="#0b1622" stroke="#1E3045" strokeWidth="1.5" />
          <rect x="140" y="110" width="120" height="70" rx="8" fill="url(#pitchG)" stroke="#1F9D6B" strokeWidth="1" opacity="0.95" />
          <line x1="200" y1="110" x2="200" y2="180" stroke="#1F9D6B" strokeWidth="0.8" opacity="0.7" />
          <circle cx="200" cy="145" r="14" fill="none" stroke="#1F9D6B" strokeWidth="0.8" opacity="0.7" />
          <circle cx="200" cy="145" r="2" fill="#D4A94F" />
          <text x="200" y="152" textAnchor="middle" fontSize="0" fill="transparent">Pelouse</text>
          {block(nord, "Tribune Nord", 20)}
          {block(centrale, "Tribune Centrale", 109)}
          {block(sud, "Tribune Sud", 198)}
        </svg>
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Disponible</span>
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-gold-500" /> Sélectionnée</span>
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-night-700" /> Complet</span>
      </div>
    </Card>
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
      .catch((e) => setError(e.response?.data?.message || "Erreur de chargement du match."))
      .finally(() => setLoading(false));
  }, [id]);

  const submit = async () => {
    if (!user) { navigate("/login", { state: { from: { pathname: `/matches/${id}` } } }); return; }
    if (!selectedZone) { setOrderError("Veuillez sélectionner une zone."); return; }
    setSubmitting(true); setOrderError("");
    try {
      const res = await api.post("/orders", { matchId: match._id, zoneId: selectedZone._id, quantity });
      const order = res.data.data.order;
      navigate(`/checkout/${order._id}`);
    } catch (e) {
      setOrderError(e.response?.data?.message || "Erreur lors de la création de la commande.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader text="Chargement du match..." />;
  if (error) return <div className="max-w-4xl mx-auto px-4 py-10"><div className="p-4 bg-danger/10 text-danger rounded-xl border border-danger/30">{error}</div></div>;
  if (!match) return null;

  const total = selectedZone ? selectedZone.priceMAD * quantity : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <Link to="/matches" className="inline-flex items-center gap-2 text-sm text-muted hover:text-gold-400 transition-colors mb-6">
        <ArrowLeft size={16} /> Retour aux matchs
      </Link>

      <Card className="p-6 sm:p-8 mb-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Badge variant="gold" className="mb-3">{match.competition}</Badge>
            <h1 className="font-display font-extrabold italic text-2xl sm:text-4xl text-white leading-tight">
              {match.homeTeam} <span className="text-gold-500 not-italic">vs</span> {match.awayTeam}
            </h1>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
              <span className="inline-flex items-center gap-2"><Calendar size={16} className="text-gold-500" /> {new Date(match.kickoffAt).toLocaleString("fr-MA", { dateStyle: "full", timeStyle: "short" })}</span>
              <span className="inline-flex items-center gap-2"><MapPin size={16} className="text-gold-500" /> {match.stadium?.name}{match.stadium?.city ? `, ${match.stadium.city}` : ""}</span>
            </div>
          </div>
          <Badge variant={match.status === "OPEN" ? "green" : "muted"}>{match.status === "OPEN" ? "Ouvert" : match.status}</Badge>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <StadiumMap zones={match.zones || []} selectedZoneId={selectedZone?._id} onSelect={(z) => { setSelectedZone(z); setOrderError(""); }} />

        <Card className="p-6 sm:p-7">
          <h3 className="font-display font-bold italic text-lg text-white mb-5">Votre réservation</h3>
          <div className="space-y-5">
            <div>
              <p className="text-sm text-muted mb-2">Zone sélectionnée</p>
              <div className={`rounded-xl px-4 py-3 border ${selectedZone ? "border-gold-500/40 bg-gold-500/5 text-white" : "border-night-700 bg-night-900/60 text-muted"}`}>
                {selectedZone ? (
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium">{selectedZone.name}</span>
                    <span className="text-gold-400 font-semibold">{selectedZone.priceMAD} DH <span className="text-muted font-normal text-sm">· {selectedZone.remaining} places</span></span>
                  </div>
                ) : "Aucune — cliquez sur une zone du plan"}
              </div>
            </div>

            <div>
              <p className="text-sm text-muted mb-2">Quantité (max. 4)</p>
              <div className="inline-flex items-center rounded-xl border border-night-700 bg-night-900/60 overflow-hidden">
                <button type="button" aria-label="Diminuer la quantité" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="h-11 w-11 flex items-center justify-center text-muted hover:text-white hover:bg-white/5 transition-colors"><Minus size={16} /></button>
                <span className="w-12 text-center font-semibold text-white">{quantity}</span>
                <button type="button" aria-label="Augmenter la quantité" onClick={() => setQuantity((q) => Math.min(4, q + 1))} className="h-11 w-11 flex items-center justify-center text-muted hover:text-white hover:bg-white/5 transition-colors"><Plus size={16} /></button>
              </div>
            </div>

            <div className="border-t border-night-700 pt-5 flex items-center justify-between">
              <span className="text-muted">Total</span>
              <span className="font-display font-extrabold italic text-3xl text-gold-gradient">{total} DH</span>
            </div>

            {orderError && <div className="p-3 bg-danger/10 text-danger rounded-xl border border-danger/30 text-sm">{orderError}</div>}

            <Button onClick={submit} disabled={submitting || !selectedZone} className="w-full" size="lg">
              <Ticket size={18} />
              {submitting ? "Création de la commande..." : "Réserver & payer (CTM)"}
            </Button>
            <p className="text-xs text-muted text-center">Prix calculé côté serveur. Commande en attente pendant 15 min.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
