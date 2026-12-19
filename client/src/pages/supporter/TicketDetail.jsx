import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Calendar, MapPin, Clock, ShieldCheck } from "lucide-react";
import api from "../../api/client";
import Loader from "../../components/ui/Loader";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Logo from "../../components/ui/Logo";

function useCountdown(targetDate) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!targetDate) return null;
  const diff = new Date(targetDate).getTime() - now;
  if (diff <= 0) return null;
  const s = Math.floor(diff / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}h ${String(m).padStart(2, "0")}m ${String(sec).padStart(2, "0")}s`;
}

export default function TicketDetail() {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [qr, setQr] = useState(null);
  const [qrError, setQrError] = useState("");
  const [qrLoading, setQrLoading] = useState(false);
  const [availableAt, setAvailableAt] = useState(null);

  useEffect(() => {
    api.get(`/tickets/${id}`)
      .then((res) => {
        setTicket(res.data.data);
        const kickoff = res.data.data.match?.kickoffAt;
        if (kickoff) setAvailableAt(new Date(new Date(kickoff).getTime() - 4 * 60 * 60 * 1000));
      })
      .catch((e) => setError(e.response?.data?.message || "Erreur de chargement du billet."))
      .finally(() => setLoading(false));
  }, [id]);

  const countdown = useCountdown(availableAt);
  const canShow = !countdown;

  const fetchQr = async () => {
    setQrLoading(true); setQrError("");
    try {
      const res = await api.get(`/tickets/${id}/qr`);
      setQr(res.data.data.qrDataUrl);
    } catch (e) {
      setQrError(e.response?.data?.message || "QR indisponible pour le moment.");
      if (e.response?.data?.data?.availableAt) setAvailableAt(new Date(e.response.data.data.availableAt));
    } finally {
      setQrLoading(false);
    }
  };

  useEffect(() => {
    if (ticket && canShow && !qr && !qrLoading) fetchQr();
    // eslint-disable-next-line
  }, [ticket, canShow]);

  if (loading) return <Loader text="Chargement du billet..." />;
  if (error) return <div className="max-w-3xl mx-auto px-4 py-10"><div className="p-4 bg-danger/10 text-danger rounded-xl border border-danger/30">{error}</div></div>;
  if (!ticket) return null;

  const m = ticket.match;
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Link to="/my-tickets" className="inline-flex items-center gap-2 text-sm text-muted hover:text-gold-400 transition-colors mb-6">
        <ArrowLeft size={16} /> Mes billets
      </Link>

      <div className="mb-6">
        <p className="text-gold-400 font-semibold tracking-[0.2em] uppercase text-xs mb-2">Billet numérique</p>
        <h1 className="font-display font-extrabold italic text-3xl text-white">Votre <span className="text-gold-gradient">billet</span></h1>
      </div>

      {/* Ticket card */}
      <div className="relative bg-night-800 border border-night-700 rounded-2xl overflow-hidden">
        {/* top accent */}
        <div className="h-1.5 bg-gold-gradient" />

        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto]">
          {/* left */}
          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 mb-6">
              <Logo markClassName="h-10 w-10" />
              <Badge variant={ticket.status === "VALID" ? "green" : "muted"}>{ticket.status === "VALID" ? "Valide" : ticket.status}</Badge>
            </div>

            <p className="text-gold-400 font-semibold tracking-[0.18em] uppercase text-xs mb-2">{m?.competition}</p>
            <h2 className="font-display font-extrabold italic text-2xl sm:text-3xl text-white leading-tight">
              {m?.homeTeam} <span className="text-gold-500 not-italic">vs</span> {m?.awayTeam}
            </h2>

            <div className="mt-5 space-y-2 text-sm text-muted">
              <p className="flex items-center gap-2"><Calendar size={15} className="text-gold-500" /> {m?.kickoffAt ? new Date(m.kickoffAt).toLocaleString("fr-MA", { dateStyle: "full", timeStyle: "short" }) : "-"}</p>
              <p className="flex items-center gap-2"><MapPin size={15} className="text-gold-500" /> {m?.stadium?.name}{m?.stadium?.city ? `, ${m.stadium.city}` : ""}</p>
            </div>

            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-night-900/60 border border-night-700 rounded-xl p-3">
                <p className="text-[11px] uppercase tracking-wider text-muted">Zone</p>
                <p className="text-white font-semibold mt-1">{ticket.zone?.name || "-"}</p>
              </div>
              <div className="bg-night-900/60 border border-night-700 rounded-xl p-3">
                <p className="text-[11px] uppercase tracking-wider text-muted">Porte</p>
                <p className="text-white font-semibold mt-1">{ticket.gate || "-"}</p>
              </div>
              <div className="bg-night-900/60 border border-night-700 rounded-xl p-3">
                <p className="text-[11px] uppercase tracking-wider text-muted">Siège</p>
                <p className="text-white font-semibold mt-1 text-sm">{ticket.seat}</p>
              </div>
              <div className="bg-night-900/60 border border-night-700 rounded-xl p-3">
                <p className="text-[11px] uppercase tracking-wider text-muted">Statut</p>
                <p className={`font-semibold mt-1 ${ticket.status === "VALID" ? "text-emerald-500" : "text-muted"}`}>{ticket.status}</p>
              </div>
            </div>
          </div>

          {/* divider with notches */}
          <div className="relative hidden md:flex items-stretch">
            <div className="w-px border-l border-dashed border-night-600 my-6" />
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 h-6 w-6 rounded-full bg-night-950 border border-night-700" />
            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 h-6 w-6 rounded-full bg-night-950 border border-night-700" />
          </div>
          <div className="md:hidden relative border-t border-dashed border-night-600 mx-6">
            <div className="absolute -left-9 -top-3 h-6 w-6 rounded-full bg-night-950 border border-night-700" />
            <div className="absolute -right-9 -top-3 h-6 w-6 rounded-full bg-night-950 border border-night-700" />
          </div>

          {/* right / QR */}
          <div className="p-6 sm:p-8 md:w-[280px] flex flex-col items-center justify-center">
            <p className="text-sm font-medium text-white mb-4 flex items-center gap-2"><ShieldCheck size={16} className="text-gold-400" /> QR d'entrée</p>

            {!canShow && (
              <div className="text-center">
                <div className="mx-auto h-36 w-36 rounded-xl bg-night-900 border border-night-700 flex items-center justify-center mb-4">
                  <Clock size={40} className="text-gold-500/50" />
                </div>
                <p className="text-sm text-muted mb-2">Disponible 4h avant le coup d'envoi</p>
                <p className="font-mono text-gold-400 font-semibold text-lg">{countdown}</p>
                <p className="text-xs text-muted mt-2">À {availableAt?.toLocaleString("fr-MA", { timeStyle: "short", dateStyle: "short" })}</p>
              </div>
            )}

            {canShow && qrLoading && <div className="h-44 w-44 rounded-xl bg-night-700/50 animate-pulse" />}
            {canShow && qrError && (
              <div className="text-center">
                <p className="text-sm text-danger mb-3">{qrError}</p>
                <button onClick={fetchQr} className="text-sm text-gold-400 hover:text-gold-300 underline underline-offset-4">Réessayer</button>
              </div>
            )}
            {canShow && qr && (
              <div className="text-center">
                <div className="bg-white p-3 rounded-xl inline-block shadow-[0_0_30px_rgba(212,169,79,0.12)]">
                  <img src={qr} alt="QR code du billet" className="w-40 h-40" />
                </div>
                <p className="text-xs text-muted mt-4 max-w-[200px]">Présentez ce QR à l'entrée (porte {ticket.gate || "-"}).</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <p className="text-xs text-muted mt-6 text-center">Billet nominatif et sécurisé — BotolaPass.</p>
    </div>
  );
}
