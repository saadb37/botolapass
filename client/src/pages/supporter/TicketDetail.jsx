import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, MapPin, ShieldCheck } from "lucide-react";
import { getTicket, getTicketQr } from "../../api/tickets";
import { getApiMessage } from "../../api/errors";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Logo from "../../components/ui/Logo";
import ErrorState from "../../components/supporter/ErrorState";
import PageSkeleton from "../../components/supporter/PageSkeleton";
import QrPanel from "../../components/supporter/QrPanel";
import StatusBadge from "../../components/supporter/StatusBadge";
import CopyField from "../../components/supporter/CopyField";
import { formatDateFr } from "../../utils/format";

const FOUR_HOURS_MS = 4 * 60 * 60 * 1000;

function unlockTime(ticket) {
  const kickoff = ticket?.match?.kickoffAt;
  if (!kickoff) return null;
  const time = new Date(kickoff).getTime();
  if (Number.isNaN(time)) return null;
  return new Date(time - FOUR_HOURS_MS);
}

export default function TicketDetail() {
  const { ticketId } = useParams();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [qr, setQr] = useState(null);
  const [qrError, setQrError] = useState("");
  const [qrLoading, setQrLoading] = useState(false);
  const [availableAt, setAvailableAt] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getTicket(ticketId);
      setTicket(data);
      setAvailableAt(unlockTime(data));
    } catch (e) {
      setError(getApiMessage(e, "Impossible de charger ce billet."));
    } finally {
      setLoading(false);
    }
  }, [ticketId]);

  useEffect(() => { load(); }, [load]);

  const fetchQr = useCallback(async () => {
    if (!ticket || ticket.status !== "VALID") return;
    setQrLoading(true);
    setQrError("");
    try {
      const data = await getTicketQr(ticket._id || ticketId);
      setQr({ qrDataUrl: data?.qrDataUrl, payload: data?.payload });
    } catch (e) {
      setQrError(getApiMessage(e, "Le QR code est indisponible pour le moment."));
      const serverAt = e.response?.data?.data?.availableAt;
      if (serverAt) setAvailableAt(new Date(serverAt));
    } finally {
      setQrLoading(false);
    }
  }, [ticket, ticketId]);

  const onUnlock = useCallback(() => { fetchQr(); }, [fetchQr]);

  useEffect(() => {
    if (!ticket || loading || ticket.status !== "VALID") return;
    if (availableAt && availableAt.getTime() > Date.now()) return;
    if (!qr && !qrLoading && !qrError) fetchQr();
  }, [ticket, loading, availableAt, qr, qrLoading, qrError, fetchQr]);

  const match = ticket?.match;
  const valid = ticket?.status === "VALID";
  const info = useMemo(() => [
    { label: "Zone", value: ticket?.zone?.name },
    { label: "Porte", value: ticket?.gate },
    { label: "Siège", value: ticket?.seat },
  ], [ticket]);

  if (loading) return <PageSkeleton title="Chargement du billet" rows={3} />;
  if (error) return <div className="max-w-3xl mx-auto px-4 py-10"><ErrorState message={error} onRetry={load} /></div>;
  if (!ticket) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <Link to="/tickets" className="inline-flex items-center gap-2 text-sm text-muted hover:text-gold-400 mb-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500">
        <ArrowLeft size={16} /> Mes billets
      </Link>

      <div className="mb-6">
        <p className="text-gold-400 font-semibold tracking-[0.2em] uppercase text-xs mb-2">Billet numérique</p>
        <h1 className="font-display font-extrabold italic text-3xl text-white">Votre <span className="text-gold-gradient">billet</span></h1>
      </div>

      <Card className="overflow-hidden">
        <div className="h-1.5 bg-gold-gradient" />
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px]">
          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <Logo markClassName="h-10 w-10" />
              <StatusBadge status={ticket.status} />
            </div>

            <p className="text-gold-400 font-semibold tracking-[0.18em] uppercase text-xs mb-2">{match?.competition || "Match"}</p>
            <h2 className="font-display font-extrabold italic text-2xl sm:text-3xl text-white leading-tight">
              {match?.homeTeam || "—"} <span className="text-gold-500 not-italic">vs</span> {match?.awayTeam || "—"}
            </h2>

            <div className="mt-5 space-y-2 text-sm text-muted">
              <p className="flex items-center gap-2"><Calendar size={15} className="text-gold-500 shrink-0" /> {formatDateFr(match?.kickoffAt)}</p>
              <p className="flex items-center gap-2"><MapPin size={15} className="text-gold-500 shrink-0" /> {match?.stadium?.name}{match?.stadium?.city ? `, ${match.stadium.city}` : ""}</p>
            </div>

            <dl className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {info.map((item) => (
                <div key={item.label} className="bg-night-900/60 border border-night-700 rounded-xl p-3">
                  <dt className="text-[11px] uppercase tracking-wider text-muted">{item.label}</dt>
                  <dd className="text-white font-semibold mt-1 break-all">{item.value || "—"}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5">
              <CopyField label="Référence du billet" value={ticket._id} />
            </div>

            {!valid && (
              <p className="mt-5 rounded-xl border border-warning/30 bg-warning/10 text-warning text-sm p-4">
                Ce billet n&apos;est pas valide. Le QR code d&apos;entrée n&apos;est pas disponible.
              </p>
            )}
          </div>

          <div className="border-t lg:border-t-0 lg:border-l border-dashed border-night-600 p-4 sm:p-6 bg-night-900/30 flex items-center justify-center">
            <div className="w-full">
              {valid ? (
                <QrPanel
                  qr={qr}
                  qrError={qrError}
                  qrLoading={qrLoading}
                  onFetch={fetchQr}
                  availableAt={availableAt}
                  onUnlock={onUnlock}
                />
              ) : (
                <Card className="p-6 text-center">
                  <ShieldCheck size={32} className="mx-auto text-muted mb-3" />
                  <p className="text-sm text-muted">QR code indisponible pour ce billet.</p>
                </Card>
              )}
            </div>
          </div>
        </div>
      </Card>

      <p className="mt-6 text-center text-xs text-muted">Présentez ce QR code à la porte indiquée sur votre billet. Augmentez la luminosité de votre écran.</p>
      <div className="mt-5 text-center">
        <Button to="/tickets" variant="secondary" size="sm">Retour à mes billets</Button>
      </div>
    </div>
  );
}
