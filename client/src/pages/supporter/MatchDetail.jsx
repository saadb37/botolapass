import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Info, MapPin, Ticket as TicketIcon } from "lucide-react";
import { getMatch } from "../../api/matches";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import ErrorState from "../../components/supporter/ErrorState";
import ZoneRow from "../../components/supporter/ZoneRow";
import StadiumMap from "../../components/supporter/StadiumMap";
import QuantitySelector from "../../components/supporter/QuantitySelector";
import OrderSummary from "../../components/supporter/OrderSummary";
import { useCountdown } from "../../components/supporter/useCountdown";
import { formatDateFr, formatPriceDH } from "../../utils/format";
import { useAuth } from "../../context/AuthContext";

export default function MatchDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [errorMsg, setErrorMsg] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { setMatch(await getMatch(id)); }
    catch (e) { setError(e.response?.data?.message || "Impossible de charger le match."); }
    finally { setLoading(false); }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  const countdown = useCountdown(match?.kickoffAt);

  const continueOrder = () => {
    if (!selected) { setErrorMsg("Choisissez d'abord une zone."); document.getElementById("zones")?.scrollIntoView({ behavior: "smooth" }); return; }
    if (!user) { navigate(`/login?returnTo=${encodeURIComponent(`/matches/${id}/zones`)}`); return; }
    navigate(`/matches/${id}/zones`, { state: { zoneId: selected._id, quantity } });
  };

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-10"><div className="h-72 bg-night-800 border border-night-700 rounded-2xl animate-pulse" /></div>;
  if (error) return <div className="max-w-3xl mx-auto px-4 py-10"><ErrorState message={error} onRetry={load} /></div>;
  if (!match) return null;

  const maxQty = Math.min(4, selected?.remaining ?? 4);
  const total = selected ? selected.priceMAD * quantity : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <Link to="/matches" className="inline-flex items-center gap-2 text-sm text-muted hover:text-gold-400 mb-6"><ArrowLeft size={16} /> Tous les matchs</Link>

      <Card className="p-6 sm:p-8 mb-8">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <Badge variant="gold" className="mb-3">{match.competition}</Badge>
            <h1 className="font-display font-extrabold italic text-2xl sm:text-4xl text-white leading-tight">{match.homeTeam} <span className="text-gold-500 not-italic">vs</span> {match.awayTeam}</h1>
            <div className="mt-4 space-y-2 text-sm text-muted">
              <p className="flex items-center gap-2"><Calendar size={16} className="text-gold-500" /> {formatDateFr(match.kickoffAt)}</p>
              <p className="flex items-center gap-2"><MapPin size={16} className="text-gold-500" /> {match.stadium?.name}{match.stadium?.city ? `, ${match.stadium.city}` : ""}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted mb-1">Coup d&apos;envoi dans</p>
            <p className="font-mono text-2xl text-gold-gradient font-bold">{countdown || "Terminé"}</p>
          </div>
        </div>
      </Card>

      <div id="zones" className="grid grid-cols-1 lg:grid-cols-2 gap-6 scroll-mt-24">
        <div className="space-y-4">
          <h2 className="font-display font-bold italic text-xl text-white">Choisissez votre zone</h2>
          <StadiumMap zones={match.zones || []} selectedZoneId={selected?._id} onSelect={(z) => { setSelected(z); setQuantity(1); setErrorMsg(""); }} />
          <div className="space-y-3">
            {(match.zones || []).map((zone) => <ZoneRow key={zone._id} zone={zone} selected={selected?._id === zone._id} onSelect={(z) => { setSelected(z); setQuantity(1); setErrorMsg(""); }} />)}
          </div>
        </div>

        <div className="space-y-4 lg:sticky lg:top-28 self-start">
          <Card className="p-5 sm:p-6">
            <h3 className="font-display font-bold italic text-lg text-white mb-4">Votre sélection</h3>
            <p className="text-sm text-muted mb-2">Zone</p>
            <p className="text-white font-medium mb-5">{selected ? `${selected.name} — ${formatPriceDH(selected.priceMAD)}` : "Aucune zone sélectionnée"}</p>
            <p className="text-sm text-muted mb-2">Quantité (1 à 4)</p>
            <QuantitySelector value={quantity} onChange={setQuantity} max={Math.max(1, maxQty)} />
            {errorMsg && <p className="mt-3 text-sm text-danger" role="alert">{errorMsg}</p>}
          </Card>
          <OrderSummary match={match} zone={selected} quantity={quantity} unitPrice={selected?.priceMAD || 0} total={total} />
          <Button onClick={continueOrder} size="lg" className="w-full"><TicketIcon size={18} /> Continuer</Button>
          <Card className="p-5 border-gold-500/20 bg-gold-500/5">
            <h3 className="flex items-center gap-2 font-display font-bold italic text-white mb-3"><Info size={17} className="text-gold-400" /> Bon à savoir</h3>
            <ul className="space-y-2 text-sm text-muted list-disc list-inside">
              <li>Billet nominatif : un nom par place.</li>
              <li>1 à 4 billets par commande.</li>
              <li>Paiement simple via CTM.</li>
              <li>QR code disponible 4 h avant le coup d&apos;envoi.</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
