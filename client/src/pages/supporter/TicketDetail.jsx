import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import TicketPass from "../../components/TicketPass";
import Icon from "../../components/Icon";
import { Button, ErrorNote, Skeleton } from "../../components/ui";
import { errMsg } from "../../lib/api";
import { qrAvailableAt } from "../../lib/format";

export default function TicketDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [qr, setQr] = useState(null);
  const [qrError, setQrError] = useState("");
  const [qrLoading, setQrLoading] = useState(false);

  useEffect(() => {
    document.title = "Mon billet, BotolaPass";
    api
      .get(`/tickets/${id}`)
      .then((res) => setTicket(res.data.data))
      .catch((e) => setError(errMsg(e, "Impossible de charger ce billet.")))
      .finally(() => setLoading(false));
  }, [id]);

  const fetchQr = useCallback(async () => {
    setQrLoading(true);
    setQrError("");
    try {
      const res = await api.get(`/tickets/${id}/qr`);
      setQr(res.data.data.qrDataUrl);
    } catch (e) {
      setQrError(errMsg(e, "Le QR code est indisponible."));
    } finally {
      setQrLoading(false);
    }
  }, [id]);

  // Ask for the QR only once the H-4 window is open, and re-check as the clock crosses it.
  const kickoff = ticket?.match?.kickoffAt;
  useEffect(() => {
    if (!kickoff || qr) return undefined;
    const wait = qrAvailableAt(kickoff).getTime() - Date.now();
    if (wait <= 0) {
      fetchQr();
      return undefined;
    }
    const t = setTimeout(fetchQr, Math.min(wait + 500, 2 ** 31 - 1));
    return () => clearTimeout(t);
  }, [kickoff, qr, fetchQr]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12" aria-busy="true">
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }
  if (error || !ticket) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ErrorNote>{error || "Ce billet est introuvable."}</ErrorNote>
        <Button to="/my-tickets" variant="outline" className="mt-6" icon="arrow-left">Mes billets</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link to="/my-tickets" className="inline-flex items-center gap-2 font-semibold text-atlas-800 hover:underline">
          <Icon name="arrow-left" size={18} /> Mes billets
        </Link>
        <Button variant="outline" size="sm" icon="printer" onClick={() => window.print()}>Imprimer</Button>
      </div>
      <TicketPass ticket={ticket} holder={user?.name} qr={qr} qrLoading={qrLoading} qrError={qrError} onRetry={fetchQr} />
      <p className="no-print mt-6 max-w-2xl text-muted">
        Ce billet est nominatif. Une pièce d'identité peut être demandée à l'entrée. Garde ton écran lumineux au moment de présenter le QR code.
      </p>
    </div>
  );
}
