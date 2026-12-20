import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMyOrders } from "../../api/orders";
import { getApiMessage } from "../../api/errors";
import { ReceiptText } from "lucide-react";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/supporter/EmptyState";
import ErrorState from "../../components/supporter/ErrorState";
import PageSkeleton from "../../components/supporter/PageSkeleton";
import StatusBadge from "../../components/supporter/StatusBadge";
import { formatDateFr, formatPriceDH } from "../../utils/format";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getMyOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(getApiMessage(e, "Impossible de charger vos commandes."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <p className="text-gold-400 font-semibold tracking-[0.2em] uppercase text-xs mb-2">Espace supporter</p>
      <h1 className="font-display font-extrabold italic text-3xl sm:text-4xl text-white mb-2">Mes <span className="text-gold-gradient">commandes</span></h1>
      <p className="text-muted mb-8">Suivez le statut de vos réservations et finalisez vos paiements.</p>

      {loading && <PageSkeleton title="Chargement de vos commandes" rows={2} />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && orders.length === 0 && (
        <EmptyState
          icon={ReceiptText}
          title="Aucune commande"
          description="Vos commandes apparaîtront ici dès votre première réservation."
          actionLabel="Découvrir les matchs"
          onAction={() => navigate("/matches")}
        />
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="space-y-4">
          {orders.map((order) => {
            const pending = order.status === "PENDING";
            const confirmed = order.status === "CONFIRMED";
            return (
              <Card key={order._id} className="p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <StatusBadge status={order.status} />
                      <span className="text-xs text-muted">{formatDateFr(order.createdAt)}</span>
                    </div>
                    <h2 className="font-display font-bold italic text-lg text-white">
                      {order.match?.homeTeam || "—"} <span className="text-gold-500 not-italic">vs</span> {order.match?.awayTeam || "—"}
                    </h2>
                    <p className="text-sm text-muted mt-1">
                      {order.zone?.name || "Zone"} · {order.quantity} billet(s) · {formatPriceDH(order.totalMAD || 0)}
                    </p>
                    <p className="text-xs text-muted mt-2 font-mono break-all">Réf. {order._id}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {pending && <Button size="sm" to={`/payment/${order._id}`}>Finaliser le paiement</Button>}
                    {confirmed && <Button size="sm" variant="secondary" to={`/orders/${order._id}/success`}>Voir mes billets</Button>}
                    {!pending && !confirmed && <Button size="sm" variant="ghost" to={`/orders/${order._id}/success`}>Détails</Button>}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
