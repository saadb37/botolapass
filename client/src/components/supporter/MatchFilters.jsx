import { RotateCcw, SlidersHorizontal } from "lucide-react";
import Card from "../ui/Card";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

export default function MatchFilters({ filters, onChange, onReset, resultCount }) {
  const set = (k) => (e) => onChange({ ...filters, [k]: e.target.value });
  return (
    <div className="sticky top-[4.25rem] z-30 -mx-4 px-4 py-3 bg-night-950/90 backdrop-blur-md border-b border-night-700/70 mb-6">
      <Card className="p-3 sm:p-4">
        <div className="flex items-center justify-between gap-3 mb-3">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-white"><SlidersHorizontal size={16} className="text-gold-400" /> Filtres</p>
          <p className="text-xs text-muted">{resultCount} résultat(s)</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr_auto_auto] gap-3 items-end">
          <Input label="Équipe" placeholder="Rechercher une équipe" value={filters.team} onChange={set("team")} />
          <Select label="Compétition" value={filters.competition} onChange={set("competition")}>
            <option value="">Toutes</option>
            <option value="Botola Pro Inwi">Botola Pro Inwi</option>
            <option value="Coupe du Trône">Coupe du Trône</option>
          </Select>
          <Input label="Ville" placeholder="Casablanca..." value={filters.city} onChange={set("city")} />
          <Input label="Date" type="date" value={filters.date} onChange={set("date")} />
          <Select label="Tri" value={filters.sort} onChange={set("sort")}>
            <option value="date">Date</option>
            <option value="price-asc">Prix croissant</option>
            <option value="price-desc">Prix décroissant</option>
          </Select>
          <Button variant="ghost" onClick={onReset} title="Réinitialiser les filtres" aria-label="Réinitialiser les filtres">
            <RotateCcw size={16} /> <span className="hidden lg:inline">Réinitialiser</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}
