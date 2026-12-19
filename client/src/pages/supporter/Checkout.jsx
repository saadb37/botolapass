import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { CheckCircle2, CreditCard, ArrowLeft, Ticket } from "lucide-react";
import api from "../../api/client";
import Loader from "../../components/ui/Loader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";

export default function Checkout() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get(`/orders/${orderId}`);
        setData(res.data.data);
      } catch (e) {
        setError(e.response?.data?.message || "Erreur de chargement de la commande.");
      } finally {
        setLoading(false);
      }
    })();
  }, [orderId]);

  const confirm = async () => {
    setConfirming(true); setError("");
    try {
      const res = await api.post("/payments/ctm/confirm", { orderId });
      setSuccess(res.data.data);
    } catch (e) {
      setError(e.response?.data?.message || "Paiement échoué. Veuillez réessayer.");
    } finally {
      setConfirming(false);
    }
  };

  if (loading) return <Loader text="Chargement de la commande..." />;
  if (error && !data) return <div className="max-w-3xl mx-auto px-4 py-10"><div className="p-4 bg-danger/10 text-danger rounded-xl border border-danger/30">{error}</div></div>;

  const { order, payment } = data || {};

  if (success) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-14">
        <Card className="p-8 sm:p-10 text-center">
          <div className="mx-auto h-16 w-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500 mb-5">
            <CheckCircle2 size={34} />
          </div>
          <p className="text-gold-400 font-semibold tracking-[0.2em] uppercase text-xs mb-2">Paiement confirmé</p>
          <h1 className="font-display font-extrabold italic text-3xl text-white mb-3">Vos billets sont prêts !</h1>
          <p className="text-muted mb-8">
            {success.tickets?.length || order?.quantity} billet(s) ont été générés pour {order?.match?.homeTeam} vs {order?.match?.awayTeam}.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button to="/my-tickets"><Ticket size={18} /> Voir mes billets</Button>
            <Button to="/matches" variant="secondary">Voir les matchs</Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <Link to="/matches" className="inline-flex items-center gap-2 text-sm text-muted hover:text-gold-400 transition-colors mb-6">
        <ArrowLeft size={16} /> Retour
      </Link>
      <p className="text-gold-400 font-semibold tracking-[0.2em] uppercase text-xs mb-2">Paiement</p>
      <h1 className="font-display font-extrabold italic text-3xl sm:text-4xl text-white mb-8">Finaliser votre <span className="text-gold-gradient">commande</span></h1>

      <div className="grid gap-6">
        <Card className="p-6">
          <h2 className="font-display font-bold italic text-lg text-white mb-4">Récapitulatif</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><p className="text-muted">Match</p><p className="text-white font-medium mt-1">{order?.match?.homeTeam} vs {order?.match?.awayTeam}</p></div>
            <div><p className="text-muted">Zone</p><p className="text-white font-medium mt-1">{order?.zone?.name}</p></div>
            <div><p className="text-muted">Quantité</p><p className="text-white font-medium mt-1">{order?.quantity} billet(s)</p></div>
            <div><p className="text-muted">Total</p><p className="text-gold-400 font-display font-bold italic text-xl mt-1">{order?.totalMAD} DH</p></div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center text-gold-400"><CreditCard size={18} /></div>
            <div>
              <h2 className="font-display font-bold italic text-lg text-white">Paiement CTM</h2>
              <p className="text-xs text-muted">Référence de paiement (simulation)</p>
            </div>
          </div>
          <div className="bg-night-900/70 border border-night-700 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted uppercase tracking-wider">Référence</p>
              <p className="font-mono text-lg text-white mt-1 tracking-wider">{payment?.reference || "—"}</p>
            </div>
            <div>
              <p className="text-xs text-muted uppercase tracking-wider">Code agence</p>
              <p className="font-mono text-lg text-white mt-1 tracking-wider">{payment?.agencyCode || "—"}</p>
            </div>
          </div>
          <p className="text-xs text-muted mt-3">Mode démo : cliquez sur « Confirmer le paiement » pour simuler la validation CTM.</p>
        </Card>

        {error && <div className="p-3 bg-danger/10 text-danger rounded-xl border border-danger/30 text-sm">{error}</div>}

        <div className="flex flex-wrap gap-3">
          <Button onClick={confirm} disabled={confirming || order?.status === "CONFIRMED"} size="lg">
            {confirming ? "Confirmation..." : "Confirmer le paiement"}
          </Button>
          <Button to="/matches" variant="secondary" size="lg">Annuler</Button>
        </div>
      </div>
    </div>
  );
}
