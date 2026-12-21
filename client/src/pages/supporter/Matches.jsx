import { useEffect, useMemo, useState } from "react";
import Fixtures, { FixturesSkeleton } from "../../components/Fixtures";
import Icon from "../../components/Icon";
import { Button, EmptyState, ErrorNote, Field, Segmented } from "../../components/ui";
import { useMatches } from "../../lib/useMatches";

const norm = (s = "") => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function Matches() {
  const { matches, loading, error, reload } = useMatches();
  const [competition, setCompetition] = useState("all");
  const [team, setTeam] = useState("");
  const [city, setCity] = useState("");

  useEffect(() => {
    document.title = "Tous les matchs, BotolaPass";
  }, []);

  const competitions = useMemo(() => [...new Set(matches.map((m) => m.competition))], [matches]);
  const cities = useMemo(() => [...new Set(matches.map((m) => m.stadium?.city).filter(Boolean))].sort(), [matches]);

  const filtered = matches.filter(
    (m) =>
      (competition === "all" || m.competition === competition) &&
      (!city || m.stadium?.city === city) &&
      (!team || norm(`${m.homeTeam} ${m.awayTeam}`).includes(norm(team)))
  );
  const filtering = competition !== "all" || team || city;

  return (
    <>
      <section className="zellige bg-navy-700 text-white">
        <div className="mx-auto max-w-7xl px-4 pb-10 pt-12 sm:px-6">
          <h1 className="font-display text-6xl font-black uppercase leading-[0.9] sm:text-7xl"><span className="gold-text">Tous les matchs</span></h1>
          <p className="mt-3 text-lg text-white/70">
            {loading ? "Chargement des affiches..." : `${matches.length} ${matches.length > 1 ? "matchs à venir" : "match à venir"}, classés par date de coup d'envoi.`}
          </p>
        </div>
        <div className="scarf" aria-hidden="true" />
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-10 grid gap-4 lg:grid-cols-[auto_1fr_220px] lg:items-end">
          <div>
            <p className="mb-1.5 text-sm font-semibold">Compétition</p>
            <Segmented
              label="Compétition"
              value={competition}
              onChange={setCompetition}
              options={[{ value: "all", label: "Toutes" }, ...competitions.map((c) => ({ value: c, label: c }))]}
            />
          </div>
          <Field label="Équipe" type="search" placeholder="Raja, Wydad, FAR..." value={team} onChange={(e) => setTeam(e.target.value)} />
          <Field label="Ville" as="select" value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">Toutes les villes</option>
            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </Field>
        </div>

        {loading && <FixturesSkeleton rows={6} />}
        {error && <ErrorNote onRetry={reload}>{error}</ErrorNote>}
        {!loading && !error && filtered.length === 0 && (
          <EmptyState
            icon="search"
            title={filtering ? "Aucun match ne correspond" : "Aucun match programmé"}
            action={filtering && <Button variant="outline" onClick={() => { setCompetition("all"); setTeam(""); setCity(""); }}>Effacer les filtres</Button>}
          >
            {filtering ? "Essaie une autre équipe, une autre ville ou retire un filtre." : "Les prochaines affiches seront publiées ici."}
          </EmptyState>
        )}
        {!loading && !error && filtered.length > 0 && (
          <>
            {filtering && (
              <p className="mb-5 flex items-center gap-2 text-muted"><Icon name="info" size={16} />{filtered.length} résultat{filtered.length > 1 ? "s" : ""}</p>
            )}
            <Fixtures matches={filtered} />
          </>
        )}
      </div>
    </>
  );
}
