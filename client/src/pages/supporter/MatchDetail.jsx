import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import StadiumMap from "../../components/StadiumMap";
import TeamCrest from "../../components/TeamCrest";
import Icon from "../../components/Icon";
import { isBookable } from "../../components/Fixtures";
import { Button, ErrorNote, Meter, Skeleton, StatusBadge } from "../../components/ui";
import { errMsg } from "../../lib/api";
import { cx } from "../../lib/cx";
import { fmtDayLong, fmtMAD, fmtTime } from "../../lib/format";
import { countdownText, useCountdown } from "../../lib/useCountdown";

const MAX_QTY = 4;

function ZoneOption({ zone, selected, onSelect }) {
  const sold = zone.remaining <= 0;
  const low = !sold && zone.remaining / zone.capacity < 0.12;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={sold}
      onClick={() => onSelect(zone)}
      className={cx(
        "w-full rounded-xl border-2 px-4 py-3 text-left transition-all duration-200",
        selected ? "border-gold-400 bg-gold-400/10 shadow-glow" : "border-line bg-card hover:-translate-y-0.5 hover:border-gold-400/50",
        sold && "cursor-not-allowed bg-white/[0.04] opacity-60 hover:border-line"
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-display text-3xl font-extrabold leading-none text-white">{zone.name}</p>
        <p className="font-display text-2xl font-extrabold text-white tnum">{fmtMAD(zone.priceMAD)}</p>
      </div>
      <div className="mt-2.5 flex items-center gap-3">
        <Meter value={1 - zone.remaining / zone.capacity} className="flex-1" label={`Remplissage ${zone.name}`} />
        <p className={cx("shrink-0 text-sm tnum", low ? "font-semibold text-gold-300" : "text-muted")}>
          {sold ? "Complet" : low ? `Dernières places, ${zone.remaining}` : `${zone.remaining.toLocaleString("fr-FR")} places`}
        </p>
      </div>
      {zone.gate && <p className="mt-1.5 text-sm text-muted">Portail {zone.gate}</p>}
    </button>
  );
}

function Skel() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6" aria-busy="true" aria-label="Chargement du match">
      <Skeleton className="h-48 w-full" />
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <Skeleton className="h-96" />
        <Skeleton className="h-96" />
      </div>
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
  const [zone, setZone] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState("");
  const countdown = useCountdown(match?.kickoffAt);

  useEffect(() => {
    let alive = true;
    api
      .get(`/matches/${id}`)
      .then((res) => {
        if (!alive) return;
        setMatch(res.data.data);
        document.title = `${res.data.data.homeTeam} contre ${res.data.data.awayTeam}, BotolaPass`;
      })
      .catch((e) => alive && setError(errMsg(e, "Impossible de charger ce match.")))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [id]);

  if (loading) return <Skel />;
  if (error || !match) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ErrorNote>{error || "Ce match est introuvable."}</ErrorNote>
        <Button to="/matches" variant="outline" className="mt-6" icon="arrow-left">Retour aux matchs</Button>
      </div>
    );
  }

  const bookable = isBookable(match) && !countdown?.done;
  const maxQty = zone ? Math.min(MAX_QTY, zone.remaining) : MAX_QTY;
  const qty = Math.min(quantity, Math.max(1, maxQty));
  const total = zone ? zone.priceMAD * qty : 0;

  const pick = (z) => {
    setZone(z);
    setOrderError("");
    setQuantity((q) => Math.min(q, Math.max(1, Math.min(MAX_QTY, z.remaining))));
  };

  const submit = async () => {
    if (!user) {
      navigate("/login", { state: { from: { pathname: `/matches/${id}` } } });
      return;
    }
    if (!zone) {
      setOrderError("Choisis d'abord une tribune sur le plan ou dans la liste.");
      return;
    }
    setSubmitting(true);
    setOrderError("");
    try {
      const res = await api.post("/orders", { matchId: match._id, zoneId: zone._id, quantity: qty });
      navigate(`/checkout/${res.data.data.order._id}`);
    } catch (e) {
      setOrderError(errMsg(e, "La réservation a échoué."));
    } finally {
      setSubmitting(false);
    }
  };

  const cta = !user ? "Se connecter pour réserver" : submitting ? "Réservation en cours" : "Réserver mes places";

  return (
    <>
      <section className="zellige bg-navy-700 text-white">
        <div className="mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6">
          <Link to="/matches" className="inline-flex items-center gap-2 group text-white/80 hover:text-white">
            <Icon name="arrow-left" size={18} className="transition-transform group-hover:-translate-x-1" /> Tous les matchs
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-x-10 gap-y-6">
            <div className="flex items-center gap-5 sm:gap-8">
              <TeamCrest name={match.homeTeam} size={76} className="float" />
              <h1 className="rise font-display text-5xl font-black uppercase leading-[0.9] sm:text-7xl"><span style={{ "--i": 0 }}>
                {match.homeTeam}
                <span className="block text-3xl text-gold-400 sm:text-4xl">contre</span>
                {match.awayTeam}
              </span></h1>
              <TeamCrest name={match.awayTeam} size={76} className="float" style={{ animationDelay: "-3.5s" }} />
            </div>
            <dl className="grid gap-2 text-lg">
              <div className="flex items-center gap-3"><Icon name="calendar" size={20} /><dt className="sr-only">Date</dt><dd className="font-semibold">{fmtDayLong(match.kickoffAt)}, {fmtTime(match.kickoffAt)}</dd></div>
              <div className="flex items-center gap-3"><Icon name="pin" size={20} /><dt className="sr-only">Stade</dt><dd>{match.stadium?.name}, {match.stadium?.city}</dd></div>
              <div className="flex flex-wrap items-center gap-3"><Icon name="stadium" size={20} /><dt className="sr-only">Compétition</dt><dd>{match.competition}</dd><StatusBadge kind="match" value={match.status} /></div>
              {countdown && !countdown.done && (
                <div className="flex items-center gap-3"><Icon name="clock" size={20} /><dt className="sr-only">Coup d'envoi</dt><dd className="tnum">Coup d'envoi dans {countdownText(countdown)}</dd></div>
              )}
            </dl>
          </div>
        </div>
        <div className="scarf" aria-hidden="true" />
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 pb-32 sm:px-6 lg:grid-cols-[1.4fr_1fr] lg:pb-14">
        <section aria-labelledby="map-title">
          <h2 id="map-title" className="font-display text-4xl font-extrabold leading-none text-white">Choisis ta tribune</h2>
          <p className="mb-5 mt-2 text-muted">Clique une tribune sur le plan, ou choisis-la dans la liste.</p>
          <div className="rounded-lg border border-line bg-card p-4 sm:p-6">
            <StadiumMap zones={match.zones || []} selectedId={zone?._id} onSelect={pick} />
          </div>
        </section>

        <aside className="lg:sticky lg:top-24 lg:self-start" aria-labelledby="book-title">
          <h2 id="book-title" className="font-display text-4xl font-extrabold leading-none text-white">Ta réservation</h2>
          {!bookable ? (
            <div className="mt-5 rounded-lg border border-line bg-card p-5">
              <p className="flex items-center gap-2 font-semibold text-ink"><Icon name="lock" size={18} /> La billetterie est fermée pour ce match.</p>
              <p className="mt-2 text-muted">Les commandes ne sont plus possibles. Consulte les prochains matchs pour réserver.</p>
              <Button to="/matches" variant="outline" className="mt-4">Voir les prochains matchs</Button>
            </div>
          ) : (
            <div className="mt-5 space-y-5">
              <div role="radiogroup" aria-label="Tribune" className="space-y-2.5">
                {(match.zones || []).map((z) => (
                  <ZoneOption key={z._id} zone={z} selected={zone?._id === z._id} onSelect={pick} />
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-line pt-5">
                <div>
                  <p className="font-semibold text-ink" id="qty-label">Nombre de billets</p>
                  <p className="text-sm text-muted">4 maximum par commande</p>
                </div>
                <div className="flex items-center" role="group" aria-labelledby="qty-label">
                  <button type="button" className="grid size-11 place-items-center rounded-l-lg border border-line bg-card hover:bg-white/[0.04] disabled:opacity-40" onClick={() => setQuantity(qty - 1)} disabled={qty <= 1} aria-label="Un billet de moins"><Icon name="minus" size={18} /></button>
                  <output className="grid h-11 w-14 place-items-center border-y border-line bg-card font-display text-3xl font-extrabold text-gold-300 tnum" aria-live="polite"><span key={qty} className="tick">{qty}</span></output>
                  <button type="button" className="grid size-11 place-items-center rounded-r-lg border border-line bg-card hover:bg-white/[0.04] disabled:opacity-40" onClick={() => setQuantity(qty + 1)} disabled={qty >= maxQty} aria-label="Un billet de plus"><Icon name="plus" size={18} /></button>
                </div>
              </div>

              <div className="hidden lg:block">
                <div className="flex items-end justify-between border-t border-line pt-5">
                  <p className="text-muted">{zone ? `${qty} × ${fmtMAD(zone.priceMAD)}` : "Total"}</p>
                  <p className="font-display text-5xl font-extrabold leading-none text-gold-300 tnum"><span key={total} className="tick">{fmtMAD(total)}</span></p>
                </div>
                {orderError && <ErrorNote className="mt-4">{orderError}</ErrorNote>}
                <Button size="lg" className="mt-4 w-full" onClick={submit} loading={submitting}>{cta}</Button>
                <p className="mt-3 text-sm text-muted">Tes places sont gardées 15 minutes pendant le paiement. Le prix final est confirmé par le serveur.</p>
              </div>
            </div>
          )}
        </aside>
      </div>

      {bookable && (
        <div className="no-print fixed inset-x-0 bottom-0 z-20 border-t border-line bg-navy-800/95 px-4 py-3 shadow-lift backdrop-blur-lg lg:hidden">
          {orderError && <ErrorNote className="mb-3">{orderError}</ErrorNote>}
          <div className="flex items-center gap-4">
            <div>
              <p className="text-sm text-muted">{zone ? `${zone.name}, ${qty} billet${qty > 1 ? "s" : ""}` : "Aucune tribune"}</p>
              <p className="font-display text-3xl font-extrabold leading-none text-white tnum">{fmtMAD(total)}</p>
            </div>
            <Button className="flex-1" onClick={submit} loading={submitting}>{user ? "Réserver" : "Se connecter"}</Button>
          </div>
        </div>
      )}
    </>
  );
}
