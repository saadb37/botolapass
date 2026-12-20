import { Calendar, MapPin, QrCode } from "lucide-react";
import Card from "../ui/Card";
import Button from "../ui/Button";
import StatusBadge from "./StatusBadge";
import { formatDateFr } from "../../utils/format";

export default function TicketCard({ ticket }) {
  const m = ticket.match;
  return (
    <Card className="overflow-hidden">
      <div className="h-1 bg-gold-gradient" />
      <div className="p-5 flex flex-col sm:flex-row gap-5">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wide text-gold-400">{m?.competition}</span>
            <StatusBadge status={ticket.status} />
          </div>
          <h3 className="font-display font-bold italic text-lg text-white">{m?.homeTeam} <span className="text-gold-500 not-italic">vs</span> {m?.awayTeam}</h3>
          <div className="mt-3 space-y-1.5 text-sm text-muted">
            <p className="flex items-center gap-2"><Calendar size={15} className="text-gold-500" /> {formatDateFr(m?.kickoffAt)}</p>
            <p className="flex items-center gap-2"><MapPin size={15} className="text-gold-500" /> {m?.stadium?.name}{m?.stadium?.city ? `, ${m.stadium.city}` : ""}</p>
          </div>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
            <div><p className="text-xs text-muted">Zone</p><p className="text-white font-medium">{ticket.zone?.name || "—"}</p></div>
            <div><p className="text-xs text-muted">Porte</p><p className="text-white font-medium">{ticket.gate || "—"}</p></div>
            <div><p className="text-xs text-muted">Siège</p><p className="text-white font-medium">{ticket.seat || "—"}</p></div>
            <div><p className="text-xs text-muted">Titulaire</p><p className="text-white font-medium truncate">{ticket.holderName || "—"}</p></div>
          </div>
        </div>
        <div className="relative sm:w-px border-t sm:border-t-0 sm:border-l border-dashed border-night-600 my-1" />
        <div className="flex sm:flex-col items-center justify-center">
          <Button to={`/tickets/${ticket._id}`} variant="secondary" size="sm" aria-label={`Afficher le QR du billet ${ticket._id}`}>
            <QrCode size={16} /> Afficher le QR
          </Button>
        </div>
      </div>
    </Card>
  );
}
