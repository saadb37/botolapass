import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Ticket, Calendar, MapPin, ChevronRight } from "lucide-react";
import api from "../../api/client";
import Loader from "../../components/ui/Loader";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";

export default function MyTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/tickets/my")
      .then((res) => setTickets(res.data.data || []))
      .catch((e) => setError(e.response?.data?.message || "Erreur de chargement des billets."))
      .finally(() => setLoading(false));
  }, []);

  const groups = {};
  for (const t of tickets) {
    const key = String(t.match?._id || t.match);
    if (!groups[key]) groups[key] = { match: t.match, tickets: [] };
    groups[key].tickets.push(t);
  }
  const grouped = Object.values(groups);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <p className="text-gold-400 font-semibold tracking-[0.2em] uppercase text-xs mb-3">Espace supporter</p>
      <h1 className="font-display font-extrabold italic text-3xl sm:text-4xl text-white mb-8">
        Mes <span className="text-gold-gradient">billets</span>
      </h1>

      {loading && <Loader text="Chargement de vos billets..." />}
      {error && <div className="p-4 bg-danger/10 text-danger rounded-xl border border-danger/30">{error}</div>}

      {!loading && !error && tickets.length === 0 && (
        <Card className="p-10 text-center">
          <Ticket className="mx-auto text-gold-500/50 mb-4" size={40} />
          <p className="text-white font-display font-bold italic text-xl">Aucun billet pour le moment</p>
          <p className="text-muted mt-2 mb-6">Votre prochain match vous attend.</p>
          <Button to="/matches">Voir les matchs</Button>
        </Card>
      )}

      <div className="space-y-6">
        {grouped.map((g) => (
          <Card key={g.match?._id || Math.random()} className="p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-5 pb-5 border-b border-night-700">
              <div>
                <Badge variant="gold" className="mb-2">{g.match?.competition || "Match"}</Badge>
                <h2 className="font-display font-bold italic text-xl text-white">
                  {g.match?.homeTeam} <span className="text-gold-500 not-italic">vs</span> {g.match?.awayTeam}
                </h2>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                  <span className="inline-flex items-center gap-2"><Calendar size={14} className="text-gold-500" /> {g.match?.kickoffAt ? new Date(g.match.kickoffAt).toLocaleString("fr-MA", { dateStyle: "medium", timeStyle: "short" }) : "-"}</span>
                  <span className="inline-flex items-center gap-2"><MapPin size={14} className="text-gold-500" /> {g.match?.stadium?.name || "Stade"}</span>
                </div>
              </div>
              <Badge variant="green">{g.tickets.length} billet(s)</Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {g.tickets.map((t) => (
                <Link key={t._id} to={`/tickets/${t._id}`} className="group flex items-center justify-between gap-4 rounded-xl border border-night-700 bg-night-900/50 px-4 py-4 hover:border-gold-500/30 hover:bg-night-900 transition-all">
                  <div>
                    <p className="font-medium text-white">{t.zone?.name} <span className="text-muted font-normal">· Siège {t.seat}</span></p>
                    <p className="text-sm text-muted mt-1">Porte {t.gate || "-"} · <span className={t.status === "VALID" ? "text-emerald-500" : "text-muted"}>{t.status}</span></p>
                  </div>
                  <span className="text-gold-400 group-hover:translate-x-1 transition-transform"><ChevronRight size={20} /></span>
                </Link>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
