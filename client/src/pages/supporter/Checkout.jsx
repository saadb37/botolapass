import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";
import { getMatch } from "../../api/matches";
import { createOrder } from "../../api/orders";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Stepper from "../../components/supporter/Stepper";
import ErrorState from "../../components/supporter/ErrorState";
import PageSkeleton from "../../components/supporter/PageSkeleton";
import OrderSummary from "../../components/supporter/OrderSummary";
import { isValidEmail, isValidPhoneMA } from "../../utils/format";

export default function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { error: toastError } = useToast();
  const state = location.state || {};
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    holderName: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });
  const [touched, setTouched] = useState({});

  const matchId = state.matchId;
  const zoneId = state.zoneId;
  const quantity = Math.max(1, Math.min(4, Number(state.quantity) || 1));
  const zone = useMemo(() => (match?.zones || []).find((z) => z._id === zoneId), [match, zoneId]);

  useEffect(() => {
    if (!matchId || !zoneId) { setLoading(false); return; }
    getMatch(matchId)
      .then(setMatch)
      .catch((e) => setError(e.response?.data?.message || "Impossible de charger le match."))
      .finally(() => setLoading(false));
  }, [matchId, zoneId]);

  useEffect(() => {
    if (user) setForm((f) => ({ ...f, holderName: f.holderName || user.name || "", email: f.email || user.email || "", phone: f.phone || user.phone || "" }));
  }, [user]);

  const errors = {
    holderName: form.holderName.trim().length < 2 ? "Nom du titulaire requis" : "",
    email: !isValidEmail(form.email) ? "Email invalide" : "",
    phone: !isValidPhoneMA(form.phone) ? "Numéro marocain invalide" : "",
  };

  const retry = () => {
    setError("");
    if (!matchId || !zoneId) { navigate("/matches", { replace: true }); return; }
    setLoading(true);
    getMatch(matchId).then(setMatch).catch((e) => setError(e.response?.data?.message || "Impossible de charger le match.")).finally(() => setLoading(false));
  };

  const submit = async (e) => {
    e.preventDefault();
    setTouched({ holderName: true, email: true, phone: true });
    if (Object.values(errors).some(Boolean)) return;
    if (!match || !zone) { toastError("Sélection invalide. Recommencez."); return; }
    if (zone.remaining != null && quantity > zone.remaining) { toastError("Pas assez de places restantes."); return; }
    setSubmitting(true);
    try {
      const order = await createOrder({ matchId, zoneId, quantity, holderNames: Array.from({ length: quantity }, () => form.holderName.trim()) });
      navigate(`/payment/${order._id}`, { replace: true, state: { fromCheckout: true } });
    } catch (err) {
      toastError(err.response?.data?.message || "Impossible de créer la commande.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageSkeleton title="Préparation du récapitulatif" rows={2} />;
  if (error) return <div className="max-w-3xl mx-auto px-4 py-10"><ErrorState message={error} onRetry={retry} /></div>;
  if (!match || !zone) return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Card className="p-8 text-center">
        <h1 className="font-display font-bold italic text-xl text-white mb-2">Sélection expirée</h1>
        <p className="text-muted mb-5">Votre sélection n&apos;est plus disponible. Choisissez à nouveau votre zone.</p>
        <Button to="/matches">Voir les matchs</Button>
      </Card>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <Link to={`/matches/${matchId}/zones`} className="inline-flex items-center gap-2 text-sm text-muted hover:text-gold-400 mb-6"><ArrowLeft size={16} /> Retour au plan du stade</Link>
      <div className="mb-8"><Stepper steps={["Match", "Zone", "Récapitulatif", "Paiement", "Billets"]} current={2} /></div>
      <h1 className="font-display font-extrabold italic text-3xl text-white mb-2">Récapitulatif</h1>
      <p className="text-muted mb-8">Vérifiez vos informations avant de procéder au paiement.</p>

      <form onSubmit={submit} className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6 items-start">
        <Card className="p-5 sm:p-6">
          <h2 className="font-display font-bold italic text-lg text-white mb-5">Informations du titulaire</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Input label="Nom du titulaire" name="holderName" value={form.holderName} onChange={(e) => setForm({ ...form, holderName: e.target.value })} onBlur={() => setTouched((t) => ({ ...t, holderName: true }))} error={touched.holderName && errors.holderName} required autoComplete="name" />
            </div>
            <Input label="Email" name="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} onBlur={() => setTouched((t) => ({ ...t, email: true }))} error={touched.email && errors.email} required autoComplete="email" />
            <Input label="Téléphone" name="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} onBlur={() => setTouched((t) => ({ ...t, phone: true }))} error={touched.phone && errors.phone} required autoComplete="tel" placeholder="06XXXXXXXX" />
          </div>
          <p className="mt-4 flex items-start gap-2 text-xs text-muted"><ShieldCheck size={16} className="text-gold-500 shrink-0 mt-0.5" /> Vos données sont utilisées uniquement pour vos billets et ne sont jamais partagées.</p>
          <Button type="submit" disabled={submitting} size="lg" className="w-full mt-6"><LockKeyhole size={18} /> {submitting ? "Création de la commande..." : "Procéder au paiement CTM"}</Button>
        </Card>
        <div className="space-y-4 lg:sticky lg:top-28">
          <OrderSummary match={match} zone={zone} quantity={quantity} unitPrice={zone.priceMAD} total={zone.priceMAD * quantity} />
        </div>
      </form>
    </div>
  );
}
