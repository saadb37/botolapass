import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, MapPin, Search, SlidersHorizontal } from "lucide-react";
import api from "../../api/client";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import { MatchCardSkeleton } from "../../components/ui/Skeleton";

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString("fr-MA", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  } catch { return ""; }
}
function statusVariant(status) {
  if (status === "OPEN") return "green";
  if (status === "SCHEDULED") return "gold";
  return "muted";
}
function statusLabel(status) {
  const map = { OPEN: "Ouvert", SCHEDULED: "À venir", CLOSED: "Fermé", FINISHED: "Terminé" };
  return map[status] || status;
}

export default function Matches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ team: "", city: "", competition: "" });

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (filters.team) params.team = filters.team;
      if (filters.city) params.city = filters.city;
      if (filters.competition) params.competition = filters.competition;
      const res = await api.get("/matches", { params });
      setMatches(res.data.data || []);
    } catch (e) {
      setError(e.response?.data?.message || "Erreur de chargement des matchs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);
  const onSubmit = (e) => { e.preventDefault(); load(); };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="mb-8">
        <p className="text-gold-400 font-semibold tracking-[0.2em] uppercase text-xs mb-3">Catalogue</p>
        <h1 className="font-display font-extrabold italic text-3xl sm:text-4xl text-white">
          Tous les <span className="text-gold-gradient">matchs</span>
        </h1>
        <p className="text-muted mt-2">Choisis ton match, ta zone, et réserve ton billet en quelques clics.</p>
      </div>

      <Card className="p-4 sm:p-5 mb-8">
        <form onSubmit={onSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] gap-3 items-end">
          <Input label="Équipe" placeholder="Raja, Wydad..." value={filters.team} onChange={(e) => setFilters({ ...filters, team: e.target.value })} />
          <Input label="Ville" placeholder="Casablanca..." value={filters.city} onChange={(e) => setFilters({ ...filters, city: e.target.value })} />
          <Input label="Compétition" placeholder="Botola Pro..." value={filters.competition} onChange={(e) => setFilters({ ...filters, competition: e.target.value })} />
          <Button type="submit" className="h-[50px]">
            <SlidersHorizontal size={16} /> Filtrer
          </Button>
        </form>
      </Card>

      {error && <div className="p-4 bg-danger/10 text-danger rounded-xl border border-danger/30 mb-6">{error}</div>}

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => <MatchCardSkeleton key={i} />)}
        </div>
      )}

      {!loading && !error && matches.length === 0 && (
        <Card className="p-10 text-center">
          <Search className="mx-auto text-gold-500/50 mb-4" size={36} />
          <p className="text-white font-display font-bold italic text-xl">Aucun match trouvé</p>
          <p className="text-muted mt-2">Essayez d'autres filtres ou réinitialisez la recherche.</p>
          <Button variant="secondary" className="mt-5" onClick={() => { setFilters({ team: "", city: "", competition: "" }); setTimeout(load, 0); }}>Réinitialiser</Button>
        </Card>
      )}

      {!loading && matches.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {matches.map((m) => (
            <Link key={m._id} to={`/matches/${m._id}`} className="block group">
              <Card hover className="p-5 h-full flex flex-col">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <Badge variant="gold">{m.competition}</Badge>
                  <Badge variant={statusVariant(m.status)}>{statusLabel(m.status)}</Badge>
                </div>
                <h2 className="font-display font-bold italic text-xl text-white leading-snug">
                  {m.homeTeam} <span className="text-gold-500 not-italic font-semibold">vs</span> {m.awayTeam}
                </h2>
                <div className="mt-4 space-y-2 text-sm text-muted flex-1">
                  <p className="flex items-center gap-2"><Calendar size={15} className="text-gold-500 shrink-0" /> {formatDate(m.kickoffAt)}</p>
                  <p className="flex items-center gap-2"><MapPin size={15} className="text-gold-500 shrink-0" /> {m.stadium?.name}{m.stadium?.city ? `, ${m.stadium.city}` : ""}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-night-700 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-muted">À partir de</p>
                    <p className="text-lg font-display font-bold text-gold-400">{m.minPriceMAD ?? "—"} DH</p>
                  </div>
                  <span className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-semibold bg-gold-gradient text-night-950 group-hover:brightness-110 transition">Réserver</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
