import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Ticket } from "lucide-react";
import { getMyTickets } from "../../api/tickets";
import { getApiMessage } from "../../api/errors";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/supporter/EmptyState";
import ErrorState from "../../components/supporter/ErrorState";
import TicketCard from "../../components/supporter/TicketCard";
import PageSkeleton from "../../components/supporter/PageSkeleton";
import { formatDateFr } from "../../utils/format";

const TABS = [
  { key: "all", label: "Tous" },
  { key: "upcoming", label: "À venir" },
  { key: "past", label: "Passés" },
];

export default function MyTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("all");
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getMyTickets();
      setTickets(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(getApiMessage(e, "Impossible de charger vos billets."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    const now = new Date().getTime();
    return tickets.filter((t) => {
      const kickoff = new Date(t.match?.kickoffAt).getTime();
      if (Number.isNaN(kickoff)) return true;
      if (tab === "upcoming") return kickoff >= now;
      if (tab === "past") return kickoff < now;
      return true;
    });
  }, [tickets, tab]);

  const groups = useMemo(() => {
    const map = new Map();
    for (const t of filtered) {
      const key = String(t.match?._id || t.match || "inconnu");
      if (!map.has(key)) map.set(key, { key, match: t.match, tickets: [] });
      map.get(key).tickets.push(t);
    }
    return Array.from(map.values()).sort((a, b) => {
      const da = new Date(a.match?.kickoffAt).getTime() || 0;
      const db = new Date(b.match?.kickoffAt).getTime() || 0;
      return db - da;
    });
  }, [filtered]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <p className="text-gold-400 font-semibold tracking-[0.2em] uppercase text-xs mb-2">Espace supporter</p>
      <h1 className="font-display font-extrabold italic text-3xl sm:text-4xl text-white mb-2">
        Mes <span className="text-gold-gradient">billets</span>
      </h1>
      <p className="text-muted mb-8">Retrouvez tous vos billets et présentez votre QR code le jour du match.</p>

      {loading && <PageSkeleton title="Chargement de vos billets" rows={2} />}

      {!loading && error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="inline-flex rounded-xl border border-night-700 bg-night-900/60 p-1" role="tablist" aria-label="Filtrer les billets">
              {TABS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.key}
                  onClick={() => setTab(item.key)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 ${tab === item.key ? "bg-gold-500/15 text-gold-400" : "text-muted hover:text-white"}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted">{filtered.length} billet(s)</p>
          </div>

          {filtered.length === 0 && (
            <EmptyState
              icon={Ticket}
              title={tab === "all" ? "Aucun billet pour le moment" : "Aucun billet dans cette catégorie"}
              description={tab === "all" ? "Votre prochain match vous attend. Réservez une place en quelques clics." : "Essayez un autre filtre pour retrouver vos billets."}
              actionLabel="Voir les matchs"
              onAction={() => navigate("/matches")}
            />
          )}

          <div className="space-y-6">
            {groups.map((group) => (
              <Card key={group.key} className="p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-5 pb-5 border-b border-night-700">
                  <div>
                    <Badge variant="gold" className="mb-2">{group.match?.competition || "Match"}</Badge>
                    <h2 className="font-display font-bold italic text-xl text-white">
                      {group.match?.homeTeam || "—"} <span className="text-gold-500 not-italic">vs</span> {group.match?.awayTeam || "—"}
                    </h2>
                    <div className="mt-2 text-sm text-muted">
                      <p>{formatDateFr(group.match?.kickoffAt)}</p>
                      {group.match?.stadium?.name && <p className="mt-1">{group.match.stadium.name}{group.match.stadium.city ? `, ${group.match.stadium.city}` : ""}</p>}
                    </div>
                  </div>
                  <Badge variant="green">{group.tickets.length} billet(s)</Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {group.tickets.map((ticket) => (
                    <TicketCard key={ticket._id} ticket={ticket} />
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
