import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, MapPin, Building2 } from "lucide-react";
import {
  getAdminStadiums,
  createStadium,
  updateStadium,
  deleteStadium,
  createZone,
  updateZone,
  deleteZone,
} from "../../api/admin";
import Loader from "../../components/ui/Loader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import AdminError from "../../components/admin/AdminError";
import { formatPriceDH } from "../../utils/format";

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
      <AdminPageHeader
        title="Stades & Zones"
        subtitle="Gérer les stades, tribunes, tarifs et capacités."
        action={
          <Button onClick={openCreateStadium} size="sm">
            <Plus size={16} /> Nouveau stade
          </Button>
        }
      />

      {loading && <Loader text="Chargement des stades..." />}
      <AdminError message={error} onRetry={load} />

      {!loading && !error && stadiums.length === 0 && (
        <Card className="p-10 text-center">
          <Building2 className="mx-auto text-gold-500/50 mb-4" size={40} />
          <p className="text-white font-display font-bold italic text-xl">Aucun stade enregistré</p>
          <p className="text-muted mt-2">Créez votre premier stade pour configurer ses tribunes.</p>
          <Button onClick={openCreateStadium} className="mt-6">Créer un stade</Button>
        </Card>
      )}

      <div className="space-y-5">
        {stadiums.map((s) => (
          <Card key={s._id} className="overflow-hidden">
            <div className="p-5 border-b border-night-700 bg-night-900/50 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold italic text-lg text-white flex items-center gap-2">
                  <MapPin size={17} className="text-gold-500" /> {s.name}
                </h2>
                <p className="text-sm text-muted mt-1">
                  {s.city} {s.address ? `· ${s.address}` : ""} ·{" "}
                  <span className="font-medium text-white">Capacité totale : {s.totalCapacity} places</span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button onClick={() => openCreateZone(s._id)} size="sm">
                  <Plus size={14} /> Ajouter zone
                </Button>
                <Button onClick={() => openEditStadium(s)} variant="secondary" size="sm">
                  <Pencil size={14} /> Modifier
                </Button>
                <Button onClick={() => handleDeleteStadium(s)} variant="danger" size="sm">
                  <Trash2 size={14} /> Supprimer
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase tracking-wider text-muted border-b border-night-700">
                  <tr>
                    <th className="px-5 py-3">Zone / Tribune</th>
                    <th className="px-5 py-3">Porte</th>
                    <th className="px-5 py-3">Prix</th>
                    <th className="px-5 py-3">Capacité</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-night-700">
                  {s.zones.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-6 text-center text-muted">
                        Aucune zone configurée pour ce stade.
                      </td>
                    </tr>
                  ) : (
                    s.zones.map((z) => (
                      <tr key={z._id} className="hover:bg-night-900/50 transition-colors">
                        <td className="px-5 py-3 font-medium text-white">{z.name}</td>
                        <td className="px-5 py-3 text-muted">{z.gate || "—"}</td>
                        <td className="px-5 py-3 font-semibold text-gold-400">{formatPriceDH(z.priceMAD)}</td>
                        <td className="px-5 py-3 text-muted">{z.capacity}</td>
                        <td className="px-5 py-3 text-right whitespace-nowrap">
                          <button
                            onClick={() => openEditZone(z)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg text-muted hover:text-gold-400 hover:bg-gold-500/10 transition-colors"
                          >
                            <Pencil size={13} /> Modifier
                          </button>
                          <button
                            onClick={() => handleDeleteZone(z)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg text-danger/90 hover:bg-danger/10 transition-colors"
                          >
                            <Trash2 size={13} /> Supprimer
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        ))}
      </div>

      {/* Stadium modal */}
      <Modal
        open={!!stadiumModal}
        onClose={() => setStadiumModal(null)}
        title={stadiumModal?.mode === "create" ? "Nouveau stade" : "Modifier le stade"}
      >
        {modalError && (
          <div className="p-3 mb-3 text-sm bg-danger/10 text-danger rounded-lg border border-danger/30">{modalError}</div>
        )}
        <form onSubmit={submitStadium} className="space-y-3">
          <Input
            label="Nom du stade *"
            required
            value={stadiumForm.name}
            onChange={(e) => setStadiumForm({ ...stadiumForm, name: e.target.value })}
          />
          <Input
            label="Ville *"
            required
            value={stadiumForm.city}
            onChange={(e) => setStadiumForm({ ...stadiumForm, city: e.target.value })}
          />
          <Input
            label="Adresse"
            value={stadiumForm.address}
            onChange={(e) => setStadiumForm({ ...stadiumForm, address: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setStadiumModal(null)}>
              Annuler
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Zone modal */}
      <Modal
        open={!!zoneModal}
        onClose={() => setZoneModal(null)}
        title={zoneModal?.mode === "create" ? "Nouvelle zone" : "Modifier la zone"}
      >
        {modalError && (
          <div className="p-3 mb-3 text-sm bg-danger/10 text-danger rounded-lg border border-danger/30">{modalError}</div>
        )}
        <form onSubmit={submitZone} className="space-y-3">
          <Input
            label="Nom (ex : Nord, Sud, Centrale) *"
            required
            value={zoneForm.name}
            onChange={(e) => setZoneForm({ ...zoneForm, name: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Prix (DH) *"
              required
              type="number"
              min="0"
              value={zoneForm.priceMAD}
              onChange={(e) => setZoneForm({ ...zoneForm, priceMAD: e.target.value })}
            />
            <Input
              label="Capacité *"
              required
              type="number"
              min="0"
              value={zoneForm.capacity}
              onChange={(e) => setZoneForm({ ...zoneForm, capacity: e.target.value })}
            />
          </div>
          <Input
            label="Porte (ex : N1, C1)"
            value={zoneForm.gate}
            onChange={(e) => setZoneForm({ ...zoneForm, gate: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setZoneModal(null)}>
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
