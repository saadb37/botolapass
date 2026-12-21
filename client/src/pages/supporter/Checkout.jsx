import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../../api/client";
import TeamCrest from "../../components/TeamCrest";
import Icon from "../../components/Icon";
import { TicketMini } from "../../components/TicketPass";
import { Button, ErrorNote, Skeleton } from "../../components/ui";
import { AnimatedCheck, Confetti, Reveal } from "../../components/motion";
import { errMsg } from "../../lib/api";
import { cx } from "../../lib/cx";
import { fmtDayLong, fmtMAD, fmtTime } from "../../lib/format";
import { clockText, useCountdown } from "../../lib/useCountdown";
import { useToast } from "../../lib/toastContext";

function Stepper({ step }) {
  const steps = ["Réservation", "Paiement", "Billets"];
  return (
    <ol className="flex items-center gap-3" aria-label="Étapes de la commande">
      {steps.map((s, i) => {
        const done = i < step;
        const current = i === step;
        return (
          <li key={s} className="flex items-center gap-3" aria-current={current ? "step" : undefined}>
            <span className={cx("grid size-8 place-items-center rounded-full font-display text-lg font-extrabold", done ? "bg-gold-400 text-navy-950" : current ? "bg-white text-navy-900 ring-4 ring-gold-400/40" : "bg-white/12 text-white/60")}>
              {done ? <Icon name="check" size={16} strokeWidth={3} /> : i + 1}
            </span>
            <span className={cx("hidden font-semibold sm:inline", current ? "text-white" : "text-white/70")}>{s}</span>
            {i < steps.length - 1 && <span className="h-px w-6 bg-white/30 sm:w-12" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}

function CopyValue({ label, value }) {
  const toast = useToast();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copié`);
    } catch {
      toast.error("Copie impossible, sélectionne le numéro à la main.");
    }
  };
  return (
    <div className="flex items-center justify-between gap-4 border-b border-line py-4 last:border-0">
      <div>
        <p className="text-sm text-muted">{label}</p>
        <p className="font-display text-4xl font-extrabold leading-none tracking-wider text-white tnum">{value || "-"}</p>
      </div>
      <Button variant="outline" size="sm" icon="copy" onClick={copy} aria-label={`Copier ${label}`}>Copier</Button>
    </div>
  );
}

export default function Checkout() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [paid, setPaid] = useState(null);
  const hold = useCountdown(data?.order?.status === "PENDING" ? data.order.expiresAt : null);

  const load = useCallback(() => {
    api
      .get(`/orders/${orderId}`)
      .then((res) => setData(res.data.data))
      .catch((e) => setError(errMsg(e, "Impossible de charger la commande.")))
      .finally(() => setLoading(false));
  }, [orderId]);

  useEffect(() => {
    document.title = "Paiement, BotolaPass";
    load();
  }, [load]);

  const confirm = async () => {
    setBusy("pay");
    setError("");
    try {
      const res = await api.post("/payments/ctm/confirm", { orderId });
      setPaid(res.data.data);
    } catch (e) {
      setError(errMsg(e, "Le paiement a échoué."));
      load();
    } finally {
      setBusy("");
    }
  };

  const cancel = async () => {
    setBusy("cancel");
    setError("");
    try {
      await api.post(`/orders/${orderId}/cancel`);
      navigate(`/matches/${data.order.match._id}`, { replace: true });
    } catch (e) {
      setError(errMsg(e, "L'annulation a échoué."));
      setBusy("");
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-12" aria-busy="true">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }
  if (!data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ErrorNote>{error || "Commande introuvable."}</ErrorNote>
        <Button to="/matches" variant="outline" className="mt-6">Voir les matchs</Button>
      </div>
    );
  }

  const { order, payment } = data;
  const m = order.match;
  const success = !!paid || order.status === "CONFIRMED";
  const expired = ["EXPIRED", "CANCELLED", "FAILED"].includes(order.status) || (hold?.done && order.status === "PENDING");
  const step = success ? 3 : 1;

  return (
    <>
      <section className="zellige bg-navy-700 text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6">
          <Stepper step={step} />
          {!success && !expired && hold && (
            <p className="flex items-center gap-2 font-semibold" role="timer">
              <Icon name="clock" size={18} /> Places gardées
              <span className={cx("font-display text-3xl font-extrabold leading-none tnum", hold.total < 180000 ? "text-red-300" : "text-gold-300")}>{clockText(hold)}</span>
            </p>
          )}
        </div>
        <div className="scarf" aria-hidden="true" />
      </section>

      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-10 sm:px-6 md:grid-cols-[1.15fr_1fr]">
        {success ? (
          <section className="relative md:col-span-2" aria-live="polite">
            <div className="flex items-center gap-4">
              <span className="relative grid size-16 shrink-0 place-items-center">
                <AnimatedCheck size={64} />
                <Confetti />
              </span>
              <div>
                <h1 className="font-display text-5xl font-black uppercase leading-none text-white">Paiement confirmé</h1>
                <p className="mt-1 text-muted">Ta commande est validée. {paid?.tickets?.length || order.quantity} billet{(paid?.tickets?.length || order.quantity) > 1 ? "s" : ""} nominatif{(paid?.tickets?.length || order.quantity) > 1 ? "s" : ""} ajouté{(paid?.tickets?.length || order.quantity) > 1 ? "s" : ""} à ton compte.</p>
              </div>
            </div>
            <p className="mt-6 flex items-start gap-3 rounded-lg bg-gold-400/12 px-4 py-3 text-gold-300">
              <Icon name="lock" size={20} className="mt-0.5 shrink-0" />
              Les QR codes s'activent 4 heures avant le coup d'envoi, le {fmtDayLong(m.kickoffAt)} à {fmtTime(m.kickoffAt)}.
            </p>
            {paid?.tickets?.length > 0 && (
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {paid.tickets.map((t, i) => (
                  <Reveal as="li" delay={i} key={t._id}><TicketMini ticket={{ ...t, match: m, zone: order.zone }} /></Reveal>
                ))}
              </ul>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to="/my-tickets" size="lg">Voir mes billets</Button>
              <Button to="/matches" variant="outline" size="lg">Réserver un autre match</Button>
            </div>
          </section>
        ) : (
          <>
            <section aria-labelledby="pay-title">
              <h1 id="pay-title" className="font-display text-5xl font-extrabold leading-none text-white">Paiement CTM</h1>
              {expired ? (
                <div className="mt-6">
                  <ErrorNote>
                    {order.status === "CANCELLED" ? "Cette commande a été annulée." : "Cette commande a expiré, tes places ont été libérées."} Recommence ta réservation pour en obtenir de nouvelles.
                  </ErrorNote>
                  <Button to={`/matches/${m._id}`} className="mt-5">Retourner au match</Button>
                </div>
              ) : (
                <>
                  <p className="mb-5 mt-2 text-muted">Règle ta commande avec les références ci-dessous, puis confirme le paiement.</p>
                  <div className="rounded-lg border border-line bg-card px-5">
                    <CopyValue label="Référence de paiement" value={payment?.reference} />
                    <CopyValue label="Code agence" value={payment?.agencyCode} />
                  </div>
                  <p className="mt-4 flex items-start gap-2 rounded-lg bg-gold-400/12 px-4 py-3 text-sm text-white">
                    <Icon name="info" size={18} className="mt-0.5 shrink-0" />
                    Paiement simulé dans cette version : le bouton ci-dessous valide la commande comme si le règlement CTM était reçu.
                  </p>
                  {error && <ErrorNote className="mt-4">{error}</ErrorNote>}
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Button size="lg" onClick={confirm} loading={busy === "pay"} disabled={!!busy}>Confirmer le paiement de {fmtMAD(order.totalMAD)}</Button>
                    <Button variant="outline" size="lg" onClick={cancel} loading={busy === "cancel"} disabled={!!busy}>Annuler la commande</Button>
                  </div>
                </>
              )}
            </section>

            <aside aria-labelledby="sum-title">
              <div className="ticket-in overflow-hidden rounded-xl border border-line bg-card shadow-lift">
                <div className="scarf" aria-hidden="true" />
                <div className="p-6">
                  <h2 id="sum-title" className="font-display text-3xl font-extrabold leading-none text-white">Ta commande</h2>
                  <div className="mt-5 flex items-center gap-3">
                    <TeamCrest name={m.homeTeam} size={36} />
                    <p className="font-bold">{m.homeTeam} <span className="font-normal text-muted">contre</span> {m.awayTeam}</p>
                    <TeamCrest name={m.awayTeam} size={36} className="ml-auto" />
                  </div>
                  <p className="mt-3 text-muted">{fmtDayLong(m.kickoffAt)}, {fmtTime(m.kickoffAt)}</p>
                  <p className="text-muted">{m.stadium?.name}, {m.stadium?.city}</p>
                </div>
                <div className="relative border-t-2 border-dashed border-line p-6">
                  <span className="absolute -left-3 -top-3 size-6 rounded-full bg-mist" aria-hidden="true" />
                  <span className="absolute -right-3 -top-3 size-6 rounded-full bg-mist" aria-hidden="true" />
                  <dl className="space-y-2">
                    <div className="flex justify-between"><dt className="text-muted">Tribune</dt><dd className="font-semibold">{order.zone?.name}, portail {order.zone?.gate || "-"}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted">Prix unitaire</dt><dd className="tnum">{fmtMAD(order.unitPriceMAD)}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted">Quantité</dt><dd className="tnum">{order.quantity}</dd></div>
                  </dl>
                  <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
                    <p className="font-semibold">Total</p>
                    <p className="font-display text-5xl font-extrabold leading-none text-white tnum">{fmtMAD(order.totalMAD)}</p>
                  </div>
                </div>
              </div>
              <p className="mt-4 text-sm text-muted">Un souci avec ta commande ? <Link to="/account" className="font-semibold text-gold-300 underline underline-offset-2">Consulte l'historique de ton compte</Link>.</p>
            </aside>
          </>
        )}
      </div>
    </>
  );
}
