import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { CheckCircle2, Ticket } from "lucide-react";
import { getOrder } from "../../api/orders";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import ErrorState from "../../components/supporter/ErrorState";
import PageSkeleton from "../../components/supporter/PageSkeleton";
import Stepper from "../../components/supporter/Stepper";
import CopyField from "../../components/supporter/CopyField";
import { formatPriceDH } from "../../utils/format";

export default function OrderSuccess() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getOrder(orderId).then(setOrder).catch((e) => setError(e.response?.data?.message || "Impossible de charger la commande.")).finally(() => setLoading(false));
  }, [orderId]);

  if (loading) return <PageSkeleton title="Chargement de votre commande" rows={2} />;
  if (error) return <div className="max-w-3xl mx-auto px-4 py-10"><ErrorState message={error} onRetry={() => window.location.reload()} /></div>;
  if (!order) return null;

  if (order.status !== "CONFIRMED") {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <Card className="p-8 text-center">
          <h1 className="font-display font-bold italic text-xl text-white mb-2">Commande en attente</h1>
          <p className="text-muted mb-5">Cette commande n&apos;est pas encore confirmée. Finalisez le paiement pour obtenir vos billets.</p>
          <Button to={`/payment/${order._id}`}>Finaliser le paiement</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="mb-8"><Stepper steps={["Match", "Zone", "Récapitulatif", "Paiement", "Billets"]} current={4} /></div>
      <Card className="p-6 sm:p-8 text-center">
        <div className="mx-auto h-16 w-16 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center mb-5"><CheckCircle2 size={34} className="text-emerald-500" /></div>
        <p className="text-gold-400 font-semibold tracking-[0.2em] uppercase text-xs mb-2">Paiement confirmé</p>
        <h1 className="font-display font-extrabold italic text-2xl sm:text-4xl text-white">Vos billets sont prêts !</h1>
        <p className="text-muted mt-3">Merci pour votre achat. Retrouvez vos billets ci-dessous et présentez le QR code le jour du match.</p>

        <div className="mt-7 space-y-3 text-left">
          <CopyField label="Référence de commande" value={order.orderNumber || order._id} />
          {order.match && <div className="rounded-xl border border-night-700 bg-night-900/60 p-4"><p className="text-xs uppercase tracking-wider text-muted mb-1">Match</p><p className="text-white font-semibold">{order.match.homeTeam} vs {order.match.awayTeam}</p><p className="text-sm text-muted mt-1">{formatPriceDH(order.totalMAD ?? order.total ?? 0)} · {order.quantity} billet(s)</p></div>}
        </div>

        <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
          <Button to="/tickets" size="lg"><Ticket size={18} /> Voir mes billets</Button>
          <Button to="/orders/my" variant="secondary" size="lg">Mes commandes</Button>
        </div>
        <p className="mt-6 text-xs text-muted">Un QR code sera disponible 4 heures avant le coup d&apos;envoi.</p>
      </Card>
    </div>
  );
}
