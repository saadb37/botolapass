import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getMatches } from "../../api/matches";
import { getApiMessage } from "../../api/errors";
import MatchCard from "../../components/supporter/MatchCard";
import MatchFilters from "../../components/supporter/MatchFilters";
import ErrorState from "../../components/supporter/ErrorState";
import EmptyState from "../../components/supporter/EmptyState";
import { MatchCardSkeleton } from "../../components/ui/Skeleton";
import Button from "../../components/ui/Button";

const PAGE_SIZE = 6;

export default function Matches() {
  const [params, setParams] = useSearchParams();
  const filters = {
    competition: params.get("competition") || "",
    city: params.get("city") || "",
    date: params.get("date") || "",
    team: params.get("team") || "",
    sort: params.get("sort") || "date",
  };
  const [data, setData] = useState({ items: [], total: 0 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const search = params.toString();

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const apiParams = {};
      if (filters.competition) apiParams.competition = filters.competition;
      if (filters.city) apiParams.city = filters.city;
      if (filters.team) apiParams.team = filters.team;
      if (filters.date) apiParams.date = filters.date;
      const result = await getMatches(apiParams);
      const items = [...result.items];
      if (filters.sort === "price-asc") items.sort((a, b) => (a.minPriceMAD || 0) - (b.minPriceMAD || 0));
      if (filters.sort === "price-desc") items.sort((a, b) => (b.minPriceMAD || 0) - (a.minPriceMAD || 0));
      setData({ items, total: result.total || items.length });
      setPage(1);
    } catch (e) {
      setError(getApiMessage(e, "Impossible de charger les matchs."));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const onChange = (next) => {
    const p = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => { if (v && v !== "date") p.set(k, v); });
    setParams(p, { replace: true });
  };

  const reset = () => setParams(new URLSearchParams(), { replace: true });
  const visible = data.items.slice(0, page * PAGE_SIZE);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="mb-6">
        <p className="text-gold-400 font-semibold tracking-[0.2em] uppercase text-xs mb-2">Catalogue</p>
        <h1 className="font-display font-extrabold italic text-3xl sm:text-4xl text-white">Les <span className="text-gold-gradient">matchs</span></h1>
        <p className="text-muted mt-2">Trouvez votre prochain rendez-vous au stade.</p>
      </div>

      <MatchFilters filters={filters} onChange={onChange} onReset={reset} resultCount={data.total} />

      {loading && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">{[0, 1, 2, 3, 4, 5].map((i) => <MatchCardSkeleton key={i} />)}</div>}
      {!loading && error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && data.items.length === 0 && (
        <EmptyState title="Aucun match trouvé" description="Essayez d'autres filtres ou réinitialisez la recherche." actionLabel="Réinitialiser les filtres" onAction={reset} />
      )}
      {!loading && !error && visible.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">{visible.map((m) => <MatchCard key={m._id} match={m} />)}</div>
          {visible.length < data.items.length && (
            <div className="text-center mt-8">
              <Button variant="secondary" onClick={() => setPage((p) => p + 1)}>Voir plus</Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
