import { useCallback, useEffect, useState } from "react";
import { Calendar, MapPin, ArrowRight, Ticket, RefreshCcw } from "lucide-react";
import api from "../../api/client";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import SectionTitle from "../ui/SectionTitle";
import { MatchCardSkeleton } from "../ui/Skeleton";
import { formatDateShortFr, formatPriceDH } from "../../utils/format";

function statusVariant(status) {
  if (status === "OPEN") return "green";
  if (status === "SCHEDULED") return "gold";
  return "muted";
}

function statusLabel(status) {
  const map = { OPEN: "Ouvert", SCHEDULED: "À venir", CLOSED: "Fermé", FINISHED: "Terminé" };
  return map[status] || status;
}

export default function UpcomingMatches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await api.get("/matches");
      const data = Array.isArray(res.data?.data) ? res.data.data : [];
      const upcoming = data.filter((m) => m.status !== "FINISHED");
      setMatches((upcoming.length ? upcoming : data).slice(0, 6));
    } catch {
      setMatches([]);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <section className="relative py-20 sm:py-24 bg-night-900/40 border-y border-night-700/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-4">
          <SectionTitle
            eyebrow="Prochains matchs"
            title="Les affiches à ne"
            highlight="pas manquer"
            subtitle="Réservez votre place pour les plus grands rendez-vous du football marocain."
            align="left"
            className="mb-0"
          />
          <Button to="/matches" variant="secondary" size="sm" className="self-start sm:self-auto shrink-0">
            Tous les matchs <ArrowRight size={16} />
          </Button>
        </div>

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
            {[...Array(3)].map((_, i) => <MatchCardSkeleton key={i} />)}
          </div>
        )}

        {!loading && (error || matches.length === 0) && (
          <Card className="mt-10 p-10 text-center">
            <Ticket className="mx-auto text-gold-500/50 mb-4" size={40} />
            <p className="text-white font-display font-bold italic text-xl">
              {error ? "Impossible de charger les matchs" : "Aucun match disponible pour le moment"}
            </p>
            <p className="text-muted mt-2">
              {error ? "Vérifiez votre connexion puis réessayez." : "Revenez bientôt ou consultez le catalogue complet."}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {error && (
                <Button onClick={load} variant="secondary">
                  <RefreshCcw size={16} /> Réessayer
                </Button>
              )}
              <Button to="/matches">Voir le catalogue</Button>
            </div>
          </Card>
        )}

        {!loading && matches.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
            {matches.map((m) => (
              <Card key={m._id} hover className="p-5 flex flex-col">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <Badge variant="gold">{m.competition}</Badge>
                  <Badge variant={statusVariant(m.status)}>{statusLabel(m.status)}</Badge>
                </div>
                <h3 className="font-display font-bold italic text-xl text-white leading-snug">
                  {m.homeTeam} <span className="text-gold-500 not-italic font-semibold">vs</span> {m.awayTeam}
                </h3>
                <div className="mt-4 space-y-2 text-sm text-muted">
                  <p className="flex items-center gap-2"><Calendar size={15} className="text-gold-500 shrink-0" /> {formatDateShortFr(m.kickoffAt)}</p>
                  <p className="flex items-center gap-2"><MapPin size={15} className="text-gold-500 shrink-0" /> {m.stadium?.name}{m.stadium?.city ? `, ${m.stadium.city}` : ""}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-night-700 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-muted">À partir de</p>
                    <p className="text-lg font-display font-bold text-gold-400">{m.minPriceMAD == null ? "—" : formatPriceDH(m.minPriceMAD)}</p>
                  </div>
                  <Button to={`/matches/${m._id}`} size="sm">Réserver</Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
