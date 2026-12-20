import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { getMatch as fetchMatch } from "../../api/matches";
import { getApiMessage } from "../../api/errors";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import PageSkeleton from "../../components/supporter/PageSkeleton";
import ErrorState from "../../components/supporter/ErrorState";
import StadiumMap from "../../components/supporter/StadiumMap";
import QuantitySelector from "../../components/supporter/QuantitySelector";
import OrderSummary from "../../components/supporter/OrderSummary";
import { formatPriceDH } from "../../utils/format";

export default function ZoneSelection() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchMatch(id)
      .then((m) => {
        setMatch(m);
        const initial = (m.zones || []).find((z) => z._id === location.state?.zoneId);
        if (initial) setSelected(initial);
        if (location.state?.quantity) setQuantity(Math.min(4, Math.max(1, location.state.quantity)));
      })
      .catch((e) => setError(getApiMessage(e, "Impossible de charger le stade.")))
      .finally(() => setLoading(false));
  }, [id, location.state]);

  const max = useMemo(() => Math.min(4, selected?.remaining ?? 4), [selected]);
  const total = selected ? selected.priceMAD * quantity : 0;

  if (loading) return <PageSkeleton title="Chargement du plan du stade" rows={2} />;
  if (error) return <div className="max-w-3xl mx-auto px-4 py-10"><ErrorState message={error} onRetry={() => window.location.reload()} /></div>;
  if (!match) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <p className="text-gold-400 font-semibold tracking-[0.2em] uppercase text-xs mb-2">Plan du stade</p>
      <h1 className="font-display font-extrabold italic text-3xl text-white mb-2">{match.homeTeam} <span className="text-gold-500 not-italic">vs</span> {match.awayTeam}</h1>
      <p className="text-muted mb-8">Sélectionnez votre tribune et le nombre de billets.</p>

      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6 items-start">
        <StadiumMap zones={match.zones || []} selectedZoneId={selected?._id} onSelect={(z) => { setSelected(z); setQuantity((q) => Math.min(q, Math.min(4, z.remaining ?? 4))); }} />
        <div className="space-y-4 lg:sticky lg:top-28">
          <Card className="p-5">
            <h2 className="font-display font-bold italic text-lg text-white mb-4">Votre choix</h2>
            <p className="text-sm text-muted">Zone sélectionnée</p>
            <p className="text-white font-medium mb-4">{selected ? `${selected.name} · ${formatPriceDH(selected.priceMAD)}` : "Aucune"}</p>
            <p className="text-sm text-muted mb-2">Quantité</p>
            <QuantitySelector value={quantity} onChange={setQuantity} max={Math.max(1, max)} />
            {selected && <p className="text-xs text-muted mt-2">{selected.remaining} place(s) restante(s) dans cette zone</p>}
          </Card>
          <OrderSummary match={match} zone={selected} quantity={quantity} unitPrice={selected?.priceMAD || 0} total={total} />
          <Button
            size="lg"
            className="w-full"
            disabled={!selected}
            onClick={() => navigate("/checkout", { state: { matchId: match._id, zoneId: selected._id, quantity } })}
          >
            Continuer vers le récapitulatif
          </Button>
          <Button variant="ghost" className="w-full" onClick={() => navigate(`/matches/${id}`)}>Retour au détail du match</Button>
        </div>
      </div>
    </div>
  );
}
