import { useEffect, useState } from "react";
import { Plus, Pencil, Archive } from "lucide-react";
import {
  getAdminMatches,
  getAdminStadiums,
  createAdminMatch,
  updateAdminMatch,
  archiveAdminMatch,
} from "../../api/admin";
import Loader from "../../components/ui/Loader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Modal from "../../components/ui/Modal";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import AdminError from "../../components/admin/AdminError";
import AdminStatusBadge from "../../components/admin/AdminStatusBadge";
import { formatDateFr, formatPriceDH } from "../../utils/format";

function toLocalDatetimeValue(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const STATUS_OPTIONS = [
  { value: "SCHEDULED", label: "À venir" },
  { value: "OPEN", label: "Ouvert" },
  { value: "CLOSED", label: "Fermé" },
  { value: "FINISHED", label: "Terminé" },
];

export default function AdminMatches() {
  const [matches, setMatches] = useState([]);
  const [stadiums, setStadiums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ team: "", status: "", includeArchived: false });

  const [modal, setModal] = useState(null); // null | { mode: 'create'|'edit', data }
  const [form, setForm] = useState({
    competition: "Botola Pro Inwi",
    homeTeam: "",
    awayTeam: "",
    stadium: "",
    kickoffAt: "",
    status: "SCHEDULED",
  });
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (filters.team) params.team = filters.team;
      if (filters.status) params.status = filters.status;
      if (filters.includeArchived) params.includeArchived = "true";

      const [mData, sData] = await Promise.all([getAdminMatches(params), getAdminStadiums()]);
      setMatches(mData);
      setStadiums(sData);
    } catch (e) {
      setError(e.response?.data?.message || "Erreur de chargement des matchs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.status, filters.includeArchived]);

  const openCreate = () => {
    setModalError("");
    setForm({
      competition: "Botola Pro Inwi",
      homeTeam: "",
      awayTeam: "",
      stadium: stadiums[0]?._id || "",
      kickoffAt: "",
      status: "SCHEDULED",
    });
    setModal({ mode: "create" });
  };

  const openEdit = (m) => {
    setModalError("");
    setForm({
      competition: m.competition,
      homeTeam: m.homeTeam,
      awayTeam: m.awayTeam,
      stadium: m.stadium?._id || "",
      kickoffAt: toLocalDatetimeValue(m.kickoffAt),
      status: m.status,
    });
    setModal({ mode: "edit", data: m });
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalError("");
    try {
      const payload = { ...form, kickoffAt: new Date(form.kickoffAt).toISOString() };
      if (modal.mode === "create") {
        await createAdminMatch(payload);
      } else {
        await updateAdminMatch(modal.data._id, payload);
      }
      setModal(null);
      await load();
    } catch (err) {
      setModalError(err.response?.data?.message || "Erreur lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async (m) => {
    if (!window.confirm(`Archiver le match "${m.homeTeam} vs ${m.awayTeam}" ?`)) return;
    try {
      await archiveAdminMatch(m._id);
      await load();
    } catch (err) {
      alert(err.response?.data?.message || "Impossible d'archiver ce match");
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Matchs"
        subtitle="Créer, modifier, ouvrir la billetterie et archiver les matchs."
        action={
          <Button onClick={openCreate} size="sm">
            <Plus size={16} /> Nouveau match
          </Button>
        }
      />

      <Card className="p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
          className="flex flex-wrap items-end gap-3"
        >
          <div className="flex-1 min-w-[180px]">
            <Input
              label="Équipe"
              placeholder="Rechercher une équipe..."
              value={filters.team}
              onChange={(e) => setFilters({ ...filters, team: e.target.value })}
            />
          </div>
          <div className="min-w-[160px]">
            <Select
              label="Statut"
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="">Tous les statuts</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </Select>
          </div>
          <label className="flex items-center gap-2 text-sm text-muted pb-3">
            <input
              type="checkbox"
              className="accent-gold-500"
              checked={filters.includeArchived}
              onChange={(e) => setFilters({ ...filters, includeArchived: e.target.checked })}
            />
            Inclure archivés
          </label>
          <Button type="submit" variant="secondary" className="mb-0.5">Filtrer</Button>
        </form>
      </Card>

      {loading && <Loader text="Chargement des matchs..." />}
      <AdminError message={error} onRetry={load} />

      {!loading && !error && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase tracking-wider text-muted border-b border-night-700 bg-night-900/60">
                <tr>
                  <th className="px-5 py-3">Match</th>
                  <th className="px-5 py-3">Compétition</th>
                  <th className="px-5 py-3">Stade</th>
                  <th className="px-5 py-3">Coup d&apos;envoi</th>
                  <th className="px-5 py-3">Prix min</th>
                  <th className="px-5 py-3">Statut</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-night-700">
                {matches.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-muted">
                      Aucun match trouvé.
                    </td>
                  </tr>
                ) : (
                  matches.map((m) => (
                    <tr key={m._id} className={`hover:bg-night-900/50 transition-colors ${m.isArchived ? "opacity-60" : ""}`}>
                      <td className="px-5 py-3 font-medium text-white">
                        {m.homeTeam} <span className="text-muted">vs</span> {m.awayTeam}
                        {m.isArchived && (
                          <span className="ml-2 text-[10px] px-1.5 py-0.5 bg-night-700 text-muted rounded">Archivé</span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-muted">{m.competition}</td>
                      <td className="px-5 py-3 text-muted">
                        {m.stadium?.name} ({m.stadium?.city})
                      </td>
                      <td className="px-5 py-3 text-muted whitespace-nowrap">{formatDateFr(m.kickoffAt)}</td>
                      <td className="px-5 py-3 font-semibold text-gold-400">{formatPriceDH(m.minPriceMAD)}</td>
                      <td className="px-5 py-3">
                        <AdminStatusBadge kind="match" status={m.status} />
                      </td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => openEdit(m)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg text-muted hover:text-gold-400 hover:bg-gold-500/10 transition-colors"
                          >
                            <Pencil size={13} /> Modifier
                          </button>
                          {!m.isArchived && (
                            <button
                              onClick={() => handleArchive(m)}
                              className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg text-danger/90 hover:bg-danger/10 transition-colors"
                            >
                              <Archive size={13} /> Archiver
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal?.mode === "create" ? "Nouveau match" : "Modifier le match"}
      >
        {modalError && (
          <div className="p-3 mb-3 text-sm bg-danger/10 text-danger rounded-lg border border-danger/30">{modalError}</div>
        )}
        <form onSubmit={submit} className="space-y-3">
          <Input
            label="Compétition *"
            required
            value={form.competition}
            onChange={(e) => setForm({ ...form, competition: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Équipe domicile *"
              required
              value={form.homeTeam}
              onChange={(e) => setForm({ ...form, homeTeam: e.target.value })}
            />
            <Input
              label="Équipe visiteur *"
              required
              value={form.awayTeam}
              onChange={(e) => setForm({ ...form, awayTeam: e.target.value })}
            />
          </div>
          <Select
            label="Stade *"
            required
            value={form.stadium}
            onChange={(e) => setForm({ ...form, stadium: e.target.value })}
          >
            <option value="">Choisir un stade</option>
            {stadiums.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name} ({s.city})
              </option>
            ))}
          </Select>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Date & heure *"
              required
              type="datetime-local"
              value={form.kickoffAt}
              onChange={(e) => setForm({ ...form, kickoffAt: e.target.value })}
            />
            <Select
              label="Statut *"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setModal(null)}>
              Annuler
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
