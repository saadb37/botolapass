import { useEffect, useState } from "react";
import {
  getAdminMatches,
  getAdminStadiums,
  createAdminMatch,
  updateAdminMatch,
  archiveAdminMatch,
} from "../../api/admin";
import Loader from "../../components/Loader";

const STATUS_BADGES = {
  SCHEDULED: "bg-blue-100 text-blue-800",
  OPEN: "bg-green-100 text-green-800",
  CLOSED: "bg-gray-200 text-gray-800",
  FINISHED: "bg-purple-100 text-purple-800",
};

function toLocalDatetimeValue(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function AdminMatches() {
  const [matches, setMatches] = useState([]);
  const [stadiums, setStadiums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ team: "", status: "", includeArchived: false });

  const [modal, setModal] = useState(null); // null | { mode: 'create'|'edit', data }
  const [form, setForm] = useState({
    competition: "Botola Pro",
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
      competition: "Botola Pro",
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
      const payload = {
        ...form,
        kickoffAt: new Date(form.kickoffAt).toISOString(),
      };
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Matchs</h1>
          <p className="text-sm text-gray-600 mt-1">Créer, modifier, ouvrir la billetterie et archiver les matchs.</p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2 rounded-lg bg-green-700 text-white text-sm font-medium hover:bg-green-800"
        >
          + Nouveau match
        </button>
      </div>

      {/* Filters */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          load();
        }}
        className="bg-white border rounded-xl p-4 flex flex-wrap items-center gap-3"
      >
        <input
          className="border rounded-lg px-3 py-2 text-sm flex-1 min-w-[180px]"
          placeholder="Rechercher une équipe..."
          value={filters.team}
          onChange={(e) => setFilters({ ...filters, team: e.target.value })}
        />
        <select
          className="border rounded-lg px-3 py-2 text-sm"
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
        >
          <option value="">Tous les statuts</option>
          <option value="SCHEDULED">SCHEDULED</option>
          <option value="OPEN">OPEN</option>
          <option value="CLOSED">CLOSED</option>
          <option value="FINISHED">FINISHED</option>
        </select>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={filters.includeArchived}
            onChange={(e) => setFilters({ ...filters, includeArchived: e.target.checked })}
          />
          Inclure archivés
        </label>
        <button className="px-4 py-2 bg-gray-900 text-white text-sm rounded-lg hover:bg-gray-800">Filtrer</button>
      </form>

      {loading && <Loader />}
      {error && <div className="p-4 bg-red-50 text-red-700 rounded border border-red-200">{error}</div>}

      {!loading && !error && (
        <div className="bg-white border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-gray-500 border-b bg-gray-50">
                <tr>
                  <th className="px-5 py-3">Match</th>
                  <th className="px-5 py-3">Compétition</th>
                  <th className="px-5 py-3">Stade</th>
                  <th className="px-5 py-3">Coup d'envoi</th>
                  <th className="px-5 py-3">Prix min</th>
                  <th className="px-5 py-3">Statut</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {matches.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-8 text-center text-gray-500">
                      Aucun match trouvé.
                    </td>
                  </tr>
                ) : (
                  matches.map((m) => (
                    <tr key={m._id} className={`hover:bg-gray-50 ${m.isArchived ? "opacity-60" : ""}`}>
                      <td className="px-5 py-3 font-medium text-gray-900">
                        {m.homeTeam} <span className="text-gray-400">vs</span> {m.awayTeam}
                        {m.isArchived && (
                          <span className="ml-2 text-[10px] px-1.5 py-0.5 bg-gray-200 text-gray-700 rounded">Archivé</span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-gray-600">{m.competition}</td>
                      <td className="px-5 py-3 text-gray-600">
                        {m.stadium?.name} ({m.stadium?.city})
                      </td>
                      <td className="px-5 py-3 text-gray-600">{new Date(m.kickoffAt).toLocaleString("fr-MA")}</td>
                      <td className="px-5 py-3 font-semibold text-green-700">{m.minPriceMAD} MAD</td>
                      <td className="px-5 py-3">
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${STATUS_BADGES[m.status] || "bg-gray-100"}`}>
                          {m.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right space-x-2 whitespace-nowrap">
                        <button onClick={() => openEdit(m)} className="text-xs font-medium text-gray-700 hover:text-green-700">
                          Modifier
                        </button>
                        {!m.isArchived && (
                          <button
                            onClick={() => handleArchive(m)}
                            className="text-xs font-medium text-red-600 hover:text-red-800"
                          >
                            Archiver
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">
              {modal.mode === "create" ? "Nouveau match" : "Modifier le match"}
            </h3>
            {modalError && <div className="p-3 text-sm bg-red-50 text-red-700 rounded border border-red-200">{modalError}</div>}
            <form onSubmit={submit} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Compétition *</label>
                <input
                  required
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  value={form.competition}
                  onChange={(e) => setForm({ ...form, competition: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Équipe domicile *</label>
                  <input
                    required
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    value={form.homeTeam}
                    onChange={(e) => setForm({ ...form, homeTeam: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Équipe visiteur *</label>
                  <input
                    required
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    value={form.awayTeam}
                    onChange={(e) => setForm({ ...form, awayTeam: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Stade *</label>
                <select
                  required
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  value={form.stadium}
                  onChange={(e) => setForm({ ...form, stadium: e.target.value })}
                >
                  <option value="">Choisir un stade</option>
                  {stadiums.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name} ({s.city})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date & heure *</label>
                  <input
                    required
                    type="datetime-local"
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    value={form.kickoffAt}
                    onChange={(e) => setForm({ ...form, kickoffAt: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Statut *</label>
                  <select
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    <option value="SCHEDULED">SCHEDULED</option>
                    <option value="OPEN">OPEN</option>
                    <option value="CLOSED">CLOSED</option>
                    <option value="FINISHED">FINISHED</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="px-4 py-2 text-sm border rounded-lg hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  disabled={saving}
                  className="px-4 py-2 text-sm bg-green-700 text-white rounded-lg hover:bg-green-800 disabled:opacity-50"
                >
                  {saving ? "Enregistrement..." : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
