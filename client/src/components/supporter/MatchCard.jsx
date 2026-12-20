import { Link } from "react-router-dom";
import { Calendar, MapPin, Ticket } from "lucide-react";
import Card from "../ui/Card";
import Button from "../ui/Button";
import StatusBadge from "./StatusBadge";
import { formatDateFr, formatPriceDH } from "../../utils/format";

function TeamShield({ name }) {
  const initials = String(name || "?").split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return (
    <span className="h-9 w-9 shrink-0 rounded-full bg-night-900 border border-gold-500/30 inline-flex items-center justify-center text-xs font-bold text-gold-400">
      {initials}
    </span>
  );
}

export default function MatchCard({ match }) {
  const soldOut = match.status === "CLOSED" || match.status === "FINISHED";
  return (
    <Card hover className="p-5 h-full flex flex-col">
      <div className="flex items-center justify-between gap-3 mb-4">
        <span className="text-xs font-semibold uppercase tracking-wide text-gold-400">{match.competition}</span>
        <StatusBadge status={match.status} />
      </div>
      <div className="space-y-2">
        {[match.homeTeam, match.awayTeam].map((team) => (
          <div key={team} className="flex items-center gap-3">
            <TeamShield name={team} />
            <span className="font-display font-semibold text-white">{team}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 space-y-2 text-sm text-muted flex-1">
        <p className="flex items-start gap-2"><Calendar size={15} className="text-gold-500 shrink-0 mt-0.5" /> {formatDateFr(match.kickoffAt)}</p>
        <p className="flex items-start gap-2"><MapPin size={15} className="text-gold-500 shrink-0 mt-0.5" /> {match.stadium?.name}{match.stadium?.city ? `, ${match.stadium.city}` : ""}</p>
      </div>
      <div className="mt-5 pt-4 border-t border-night-700 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs text-muted">À partir de</p>
          <p className="font-display font-bold text-lg text-gold-400">{formatPriceDH(match.minPriceMAD)}</p>
        </div>
        <Button as={Link} to={`/matches/${match._id}`} size="sm" disabled={soldOut}>
          <Ticket size={15} /> {soldOut ? "Indisponible" : "Réserver"}
        </Button>
      </div>
    </Card>
  );
}
