import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../../api/client";
import Loader from "../../components/Loader";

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
  return `${h}h ${String(m).padStart(2,"0")}m ${String(sec).padStart(2,"0")}s`;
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
      .catch((e) => setError(e.response?.data?.message || "Erreur de chargement"))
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
      setQrError(e.response?.data?.message || "QR indisponible");
      if (e.response?.data?.data?.availableAt) setAvailableAt(new Date(e.response.data.data.availableAt));
    } finally {
      setQrLoading(false);
    }
  };

  useEffect(() => {
    if (ticket && canShow && !qr && !qrLoading) fetchQr();
    // eslint-disable-next-line
  }, [ticket, canShow]);

  if (loading) return <Loader />;
  if (error) return <div className="max-w-3xl mx-auto p-4 mt-6 bg-red-50 text-red-700 rounded border">{error}</div>;
  if (!ticket) return null;

  const m = ticket.match;
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link to="/my-tickets" className="text-sm text-gray-600 hover:underline">&larr; Mes tickets</Link>
      <div className="bg-white border rounded-lg p-6 mt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-green-700">{m?.competition}</p>
        <h1 className="text-2xl font-bold mt-1">{m?.homeTeam} vs {m?.awayTeam}</h1>
        <p className="text-gray-600 mt-2">{m?.stadium?.name} · {m?.stadium?.city}</p>
        <p className="text-gray-600">{new Date(m?.kickoffAt).toLocaleString("fr-MA")}</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 text-sm">
          <div><div className="text-gray-500">Zone</div><div className="font-medium">{ticket.zone?.name}</div></div>
          <div><div className="text-gray-500">Porte</div><div className="font-medium">{ticket.gate || "-"}</div></div>
          <div><div className="text-gray-500">Siège</div><div className="font-medium">{ticket.seat}</div></div>
          <div><div className="text-gray-500">Statut</div><div className="font-medium">{ticket.status}</div></div>
        </div>

        <div className="mt-8 border-t pt-6">
          <h2 className="font-semibold mb-3">QR Code d'entrée</h2>
          {!canShow && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded text-amber-800">
              <p className="font-medium">QR disponible 4 heures avant le coup d'envoi.</p>
              <p className="mt-1">Disponible dans : <span className="font-mono font-semibold">{countdown}</span></p>
              <p className="text-sm mt-1 text-amber-700">Disponible à : {availableAt?.toLocaleString("fr-MA")}</p>
            </div>
          )}
          {canShow && qrLoading && <p className="text-gray-500">Génération du QR...</p>}
          {canShow && qrError && (
            <div className="p-3 bg-red-50 text-red-700 rounded border border-red-200 text-sm">
              {qrError} <button onClick={fetchQr} className="underline ml-2">Réessayer</button>
            </div>
          )}
          {canShow && qr && (
            <div className="flex flex-col items-center gap-3">
              <img src={qr} alt="QR code du ticket" className="w-56 h-56 border rounded bg-white p-2" />
              <p className="text-xs text-gray-500">Présente ce QR à l'entrée (porte {ticket.gate || "-"}).</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
