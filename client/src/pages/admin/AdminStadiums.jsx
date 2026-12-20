import { useEffect, useState } from "react";
import {
  getAdminStadiums,
  createStadium,
  updateStadium,
  deleteStadium,
  createZone,
  updateZone,
  deleteZone,
} from "../../api/admin";
import Loader from "../../components/Loader";

export default function AdminStadiums() {
  const [stadiums, setStadiums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [stadiumModal, setStadiumModal] = useState(null); // null | { mode: 'create'|'edit', data }
  const [stadiumForm, setStadiumForm] = useState({ name: "", city: "", address: "" });

  const [zoneModal, setZoneModal] = useState(null); // null | { mode: 'create'|'edit', stadiumId, data }
  const [zoneForm, setZoneForm] = useState({ name: "", priceMAD: "", capacity: "", gate: "" });

  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAdminStadiums();
      setStadiums(data);
    } catch (e) {
      setError(e.response?.data?.message || "Erreur de chargement des stades");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreateStadium = () => {
    setModalError("");
    setStadiumForm({ name: "", city: "", address: "" });
    setStadiumModal({ mode: "create" });
  };

  const openEditStadium = (s) => {
    setModalError("");
    setStadiumForm({ name: s.name, city: s.city, address: s.address || "" });
    setStadiumModal({ mode: "edit", data: s });
  };

  const submitStadium = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalError("");
    try {
      if (stadiumModal.mode === "create") {
        await createStadium(stadiumForm);
      } else {
        await updateStadium(stadiumModal.data._id, stadiumForm);
      }
      setStadiumModal(null);
      await load();
    } catch (err) {
      setModalError(err.response?.data?.message || "Erreur lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStadium = async (s) => {
    if (!window.confirm(`Supprimer le stade "${s.name}" et toutes ses zones ?`)) return;
    try {
      await deleteStadium(s._id);
      await load();
    } catch (err) {
      alert(err.response?.data?.message || "Impossible de supprimer ce stade");
    }
  };

  const openCreateZone = (stadiumId) => {
    setModalError("");
    setZoneForm({ name: "", priceMAD: "", capacity: "", gate: "" });
    setZoneModal({ mode: "create", stadiumId });
  };

  const openEditZone = (z) => {
    setModalError("");
    setZoneForm({
      name: z.name,
      priceMAD: String(z.priceMAD),
      capacity: String(z.capacity),
      gate: z.gate || "",
    });
    setZoneModal({ mode: "edit", stadiumId: z.stadium, data: z });
  };

  const submitZone = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalError("");
    try {
      const payload = {
        name: zoneForm.name,
        priceMAD: Number(zoneForm.priceMAD),
        capacity: Number(zoneForm.capacity),
        gate: zoneForm.gate,
      };
      if (zoneModal.mode === "create") {
        await createZone(zoneModal.stadiumId, payload);
      } else {
        await updateZone(zoneModal.data._id, payload);
      }
      setZoneModal(null);
      await load();
    } catch (err) {
      setModalError(err.response?.data?.message || "Erreur lors de l'enregistrement de la zone");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteZone = async (z) => {
    if (!window.confirm(`Supprimer la zone "${z.name}" ?`)) return;
    try {
      await deleteZone(z._id);
      await load();
    } catch (err) {
      alert(err.response?.data?.message || "Impossible de supprimer cette zone");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Stades & Zones</h1>
          <p className="text-sm text-gray-600 mt-1">Gérer les stades, tribunes, tarifs et capacités.</p>
        </div>
        <button
          onClick={openCreateStadium}
          className="px-4 py-2 rounded-lg bg-green-700 text-white text-sm font-medium hover:bg-green-800"
        >
          + Nouveau stade
        </button>
      </div>

      {loading && <Loader />}
      {error && <div className="p-4 bg-red-50 text-red-700 rounded border border-red-200">{error}</div>}

      {!loading && !error && stadiums.length === 0 && (
        <div className="p-8 text-center text-gray-500 bg-white rounded-xl border">Aucun stade enregistré.</div>
      )}

      <div className="space-y-5">
        {stadiums.map((s) => (
          <div key={s._id} className="bg-white border rounded-xl overflow-hidden">
            <div className="p-5 border-b bg-gray-50/70 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">{s.name}</h2>
                <p className="text-sm text-gray-600">
                  {s.city} {s.address ? `· ${s.address}` : ""} ·{" "}
                  <span className="font-medium text-gray-800">Capacité totale : {s.totalCapacity} places</span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => openCreateZone(s._id)}
                  className="px-3 py-1.5 text-xs font-medium rounded-md bg-green-700 text-white hover:bg-green-800"
                >
                  + Ajouter zone
                </button>
                <button
                  onClick={() => openEditStadium(s)}
                  className="px-3 py-1.5 text-xs font-medium rounded-md border border-gray-300 hover:bg-white"
                >
                  Modifier
                </button>
                <button
                  onClick={() => handleDeleteStadium(s)}
                  className="px-3 py-1.5 text-xs font-medium rounded-md border border-red-200 text-red-700 hover:bg-red-50"
                >
                  Supprimer
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-gray-500 border-b bg-white">
                  <tr>
                    <th className="px-5 py-3">Zone / Tribune</th>
                    <th className="px-5 py-3">Porte</th>
                    <th className="px-5 py-3">Prix (MAD)</th>
                    <th className="px-5 py-3">Capacité</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {s.zones.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-4 text-center text-gray-500">
                        Aucune zone configurée pour ce stade.
                      </td>
                    </tr>
                  ) : (
                    s.zones.map((z) => (
                      <tr key={z._id} className="hover:bg-gray-50">
                        <td className="px-5 py-3 font-medium text-gray-900">{z.name}</td>
                        <td className="px-5 py-3 text-gray-600">{z.gate || "-"}</td>
                        <td className="px-5 py-3 font-semibold text-green-700">{z.priceMAD} MAD</td>
                        <td className="px-5 py-3 text-gray-700">{z.capacity}</td>
                        <td className="px-5 py-3 text-right space-x-2">
                          <button
                            onClick={() => openEditZone(z)}
                            className="text-xs font-medium text-gray-700 hover:text-green-700"
                          >
                            Modifier
                          </button>
                          <button
                            onClick={() => handleDeleteZone(z)}
                            className="text-xs font-medium text-red-600 hover:text-red-800"
                          >
                            Supprimer
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      {/* Stadium Modal */}
      {stadiumModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">
              {stadiumModal.mode === "create" ? "Nouveau stade" : "Modifier le stade"}
            </h3>
            {modalError && <div className="p-3 text-sm bg-red-50 text-red-700 rounded border border-red-200">{modalError}</div>}
            <form onSubmit={submitStadium} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom du stade *</label>
                <input
                  required
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  value={stadiumForm.name}
                  onChange={(e) => setStadiumForm({ ...stadiumForm, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ville *</label>
                <input
                  required
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  value={stadiumForm.city}
                  onChange={(e) => setStadiumForm({ ...stadiumForm, city: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
                <input
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  value={stadiumForm.address}
                  onChange={(e) => setStadiumForm({ ...stadiumForm, address: e.target.value })}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStadiumModal(null)}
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

      {/* Zone Modal */}
      {zoneModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">
              {zoneModal.mode === "create" ? "Nouvelle zone" : "Modifier la zone"}
            </h3>
            {modalError && <div className="p-3 text-sm bg-red-50 text-red-700 rounded border border-red-200">{modalError}</div>}
            <form onSubmit={submitZone} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom (ex: Nord, Sud, Centrale) *</label>
                <input
                  required
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  value={zoneForm.name}
                  onChange={(e) => setZoneForm({ ...zoneForm, name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prix (MAD) *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    value={zoneForm.priceMAD}
                    onChange={(e) => setZoneForm({ ...zoneForm, priceMAD: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Capacité *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    value={zoneForm.capacity}
                    onChange={(e) => setZoneForm({ ...zoneForm, capacity: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Porte (ex: N1, C1)</label>
                <input
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  value={zoneForm.gate}
                  onChange={(e) => setZoneForm({ ...zoneForm, gate: e.target.value })}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setZoneModal(null)}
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
