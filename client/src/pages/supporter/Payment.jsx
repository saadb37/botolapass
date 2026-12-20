import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Landmark, Loader2, LockKeyhole, ShieldCheck } from "lucide-react";
import { getOrder } from "../../api/orders";
import { confirmCtm } from "../../api/payments";
import { getApiMessage } from "../../api/errors";
import { useToast } from "../../context/ToastContext";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Stepper from "../../components/supporter/Stepper";
import ErrorState from "../../components/supporter/ErrorState";
import PageSkeleton from "../../components/supporter/PageSkeleton";
import { useCountdown } from "../../components/supporter/useCountdown";
import { formatPriceDH } from "../../utils/format";

export default function Payment() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { toast, error: toastError } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setOrder(await getOrder(orderId));
    } catch (e) {
      setError(getApiMessage(e, "Impossible de charger la commande."));
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => { load(); }, [load]);

  const expiresAt = order?.expiresAt || order?.expirationAt;
  const onExpire = useCallback(() => setError("Le délai de paiement a expiré. Veuillez créer une nouvelle commande."), []);
  const countdown = useCountdown(expiresAt, onExpire);

  const confirm = async () => {
    setConfirming(true);
    try {
      await confirmCtm(orderId);
      toast("Paiement confirmé avec succès");
      navigate(`/orders/${orderId}/success`, { replace: true });
    } catch (err) {
      const msg = getApiMessage(err, "Le paiement n'a pas pu être confirmé. Vérifiez vos informations CTM et réessayez.");
      setError(msg);
      toastError(msg);
      load();
    } finally {
      setConfirming(false);
    }
  };

  if (loading) return <PageSkeleton title="Chargement du paiement" rows={2} />;
  if (error) return <div className="max-w-3xl mx-auto px-4 py-10"><ErrorState message={error} onRetry={() => { if (error.includes("expiré")) navigate("/matches"); else load(); }} /></div>;
  if (!order) return null;

  const confirmed = order.status === "CONFIRMED";
  const total = order.totalMAD ?? order.total ?? order.amount;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <Link to="/orders/my" className="inline-flex items-center gap-2 text-sm text-muted hover:text-gold-400 mb-6"><ArrowLeft size={16} /> Mes commandes</Link>
      <div className="mb-8"><Stepper steps={["Match", "Zone", "Récapitulatif", "Paiement", "Billets"]} current={3} /></div>

      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <p className="text-gold-400 font-semibold tracking-[0.2em] uppercase text-xs mb-2">Paiement sécurisé</p>
            <h1 className="font-display font-extrabold italic text-2xl sm:text-3xl text-white">Finaliser avec CTM</h1>
          </div>
          {countdown && !confirmed && (
            <div className="text-right">
              <p className="text-xs text-muted">Expire dans</p>
              <p className="font-mono text-xl text-gold-gradient font-bold">{countdown}</p>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-gold-500/25 bg-gold-500/5 p-5 mb-6 flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="h-11 w-11 rounded-xl bg-gold-500/15 text-gold-400 flex items-center justify-center"><Landmark size={22} /></span>
            <div><p className="text-white font-semibold">Portefeuille CTM</p><p className="text-xs text-muted">Payez depuis votre compte CTM</p></div>
          </div>
          <p className="font-display font-extrabold italic text-2xl text-gold-gradient">{formatPriceDH(total)}</p>
        </div>

        {order.payment?.reference && (
          <p className="mb-6 text-xs text-muted">
            Référence CTM : <span className="font-mono text-white">{order.payment.reference}</span>
            {order.payment.agencyCode ? ` · Agence ${order.payment.agencyCode}` : ""}
          </p>
        )}

        {confirmed ? (
          <div className="text-center py-4">
            <p className="text-emerald-500 font-semibold mb-4">Cette commande est déjà confirmée.</p>
            <Button to={`/orders/${orderId}/success`}>Voir mes billets</Button>
          </div>
        ) : (
          <>
            <ol className="space-y-3 mb-6">
              <li className="flex items-start gap-3 text-sm text-muted"><span className="h-6 w-6 shrink-0 rounded-full bg-gold-500/15 text-gold-400 inline-flex items-center justify-center text-xs font-bold">1</span> Ouvrez l&apos;application CTM sur votre téléphone.</li>
              <li className="flex items-start gap-3 text-sm text-muted"><span className="h-6 w-6 shrink-0 rounded-full bg-gold-500/15 text-gold-400 inline-flex items-center justify-center text-xs font-bold">2</span> Validez le paiement de <span className="text-white font-medium">{formatPriceDH(total)}</span> depuis votre portefeuille.</li>
              <li className="flex items-start gap-3 text-sm text-muted"><span className="h-6 w-6 shrink-0 rounded-full bg-gold-500/15 text-gold-400 inline-flex items-center justify-center text-xs font-bold">3</span> Cliquez sur « Confirmer le paiement » ci-dessous.</li>
            </ol>
            <button
              type="button"
              onClick={confirm}
              disabled={confirming}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold bg-gold-gradient text-night-950 hover:shadow-glow transition-all disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
            >
              {confirming ? <Loader2 size={18} className="animate-spin" /> : <LockKeyhole size={18} />}
              {confirming ? "Confirmation en cours..." : "Confirmer le paiement"}
            </button>
            <p className="mt-4 flex items-center justify-center gap-2 text-xs text-muted"><ShieldCheck size={15} className="text-gold-500" /> Aucune information bancaire n&apos;est saisie sur ce site.</p>
          </>
        )}
      </Card>
    </div>
  );
}
