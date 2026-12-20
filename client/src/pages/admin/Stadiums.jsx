import { useEffect, useState } from "react";
import api from "../../api/client";
import ConfirmModal from "../../components/admin/ConfirmModal";
import { Button, EmptyState, ErrorNote, Field, Modal, PageHeader, Skeleton } from "../../components/ui";
import { table, tableWrap, td, th, num } from "../../components/admin/tableStyles";
import { errMsg } from "../../lib/api";
import { fmtInt, fmtMAD } from "../../lib/format";
import { useToast } from "../../lib/toastContext";
import { useFetch } from "../../lib/useFetch";

/** One modal for both stadiums and zones: fields differ, the save flow is identical. */
function FormModal({ title, fields, initial, onSubmit, onClose, hint }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    const v = {};
    for (const f of fields) {
      const val = String(form[f.name] ?? "").trim();
      if (f.required && !val) v[f.name] = `Renseigne ${f.label.toLowerCase()}.`;
      if (f.type === "number" && val && Number(val) < (f.min ?? 0)) v[f.name] = `La valeur minimale est ${f.min ?? 0}.`;
    }
    setErrors(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    setError("");
    try {
      await onSubmit(form);
    } catch (e) {
      setError(errMsg(e, "Enregistrement impossible."));
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={onClose} title={title} footer={<><Button variant="outline" onClick={onClose} disabled={busy}>Annuler</Button><Button variant="dark" onClick={save} loading={busy}>Enregistrer</Button></>}>
      <div className="space-y-4">
        {fields.map((f) => (
          <Field key={f.name} label={f.label} type={f.type || "text"} min={f.min} value={form[f.name] ?? ""} error={errors[f.name]} hint={f.hint} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
        ))}
        {hint && <p className="text-sm text-muted">{hint}</p>}
      </div>
      {error && <ErrorNote className="mt-4">{error}</ErrorNote>}
    </Modal>
  );
}

const STADIUM_FIELDS = [
  { name: "name", label: "Nom du stade", required: true },
  { name: "city", label: "Ville", required: true },
  { name: "address", label: "Adresse" },
];
const ZONE_FIELDS = [
  { name: "name", label: "Nom de la zone", required: true },
  { name: "gate", label: "Portail", hint: "Affiché sur le billet, par exemple N1." },
  { name: "priceMAD", label: "Prix du billet (MAD)", type: "number", min: 0, required: true },
  { name: "capacity", label: "Capacité", type: "number", min: 1, required: true },
];

export default function Stadiums() {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch("/admin/stadiums");
  const [modal, setModal] = useState(null); // { kind: 'stadium'|'zone', stadium?, zone? }
  const [removing, setRemoving] = useState(null); // { kind, item }
  const [busy, setBusy] = useState(false);
  const [removeError, setRemoveError] = useState("");

  useEffect(() => {
    document.title = "Stades et zones, administration BotolaPass";
  }, []);

  const done = (msg) => {
    toast.success(msg);
    setModal(null);
    reload();
  };

  const submit = async (form) => {
    const { kind, stadium, zone } = modal;
    if (kind === "stadium") {
      if (stadium) await api.put(`/admin/stadiums/${stadium._id}`, form);
      else await api.post("/admin/stadiums", form);
      done(stadium ? "Stade modifié" : "Stade créé");
    } else {
      const body = { ...form, priceMAD: Number(form.priceMAD), capacity: Number(form.capacity), stadium: stadium._id };
      if (zone) await api.put(`/admin/zones/${zone._id}`, body);
      else await api.post("/admin/zones", body);
      done(zone ? "Zone modifiée" : "Zone ajoutée");
    }
  };

  const remove = async () => {
    setBusy(true);
    setRemoveError("");
    try {
      await api.delete(removing.kind === "stadium" ? `/admin/stadiums/${removing.item._id}` : `/admin/zones/${removing.item._id}`);
      toast.success(removing.kind === "stadium" ? "Stade supprimé" : "Zone supprimée");
      setRemoving(null);
      reload();
    } catch (e) {
      setRemoveError(errMsg(e, "Suppression impossible."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Stades et zones" subtitle="Les tribunes, leurs prix et leur capacité. Le plan public reconnaît les zones nommées Nord, Sud et Centrale." actions={<Button icon="plus" onClick={() => setModal({ kind: "stadium" })}>Nouveau stade</Button>} />
      {error && <ErrorNote onRetry={reload}>{error}</ErrorNote>}
      {loading && <Skeleton className="h-72 w-full" />}
      {!loading && !error && data?.length === 0 && <EmptyState icon="stadium" title="Aucun stade" action={<Button onClick={() => setModal({ kind: "stadium" })}>Créer le premier stade</Button>}>Ajoute un stade et ses tribunes pour pouvoir programmer des matchs.</EmptyState>}

      <div className="space-y-10">
        {data?.map((s) => (
          <section key={s._id} aria-labelledby={`st-${s._id}`}>
            <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-atlas-900 pb-3">
              <div>
                <h2 id={`st-${s._id}`} className="font-display text-4xl font-extrabold leading-none text-atlas-900">{s.name}</h2>
                <p className="mt-1 text-muted">{s.city}{s.address ? `, ${s.address}` : ""}. {fmtInt(s.capacity)} places, {s.matchesCount} match{s.matchesCount > 1 ? "s" : ""}.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="dark" icon="plus" onClick={() => setModal({ kind: "zone", stadium: s })}>Ajouter une zone</Button>
                <Button size="sm" variant="outline" icon="edit" onClick={() => setModal({ kind: "stadium", stadium: s })} aria-label={`Modifier ${s.name}`}>Modifier</Button>
                <Button size="sm" variant="danger" icon="trash" onClick={() => { setRemoving({ kind: "stadium", item: s }); setRemoveError(""); }} aria-label={`Supprimer ${s.name}`}>Supprimer</Button>
              </div>
            </div>
            {s.zones.length === 0 ? (
              <p className="py-5 text-muted">Ce stade n'a pas encore de zone : aucun billet ne peut être vendu pour ses matchs.</p>
            ) : (
              <div className={`${tableWrap} mt-4`}>
                <table className={table}>
                  <caption className="sr-only">Zones de {s.name}</caption>
                  <thead><tr><th className={th} scope="col">Zone</th><th className={th} scope="col">Portail</th><th className={`${th} ${num}`} scope="col">Prix</th><th className={`${th} ${num}`} scope="col">Capacité</th><th className={th} scope="col"><span className="sr-only">Actions</span></th></tr></thead>
                  <tbody>
                    {s.zones.map((z) => (
                      <tr key={z._id}>
                        <td className={`${td} font-semibold`}>{z.name}</td>
                        <td className={td}>{z.gate || "-"}</td>
                        <td className={`${td} ${num}`}>{fmtMAD(z.priceMAD)}</td>
                        <td className={`${td} ${num}`}>{fmtInt(z.capacity)}</td>
                        <td className={`${td} whitespace-nowrap text-right`}>
                          <Button variant="ghost" size="sm" icon="edit" onClick={() => setModal({ kind: "zone", stadium: s, zone: z })} aria-label={`Modifier la zone ${z.name}`}>Modifier</Button>
                          <Button variant="ghost" size="sm" icon="trash" onClick={() => { setRemoving({ kind: "zone", item: z }); setRemoveError(""); }} aria-label={`Supprimer la zone ${z.name}`}>Supprimer</Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}
      </div>

      {modal && (
        <FormModal
          title={modal.kind === "stadium" ? (modal.stadium ? "Modifier le stade" : "Nouveau stade") : modal.zone ? `Modifier la zone ${modal.zone.name}` : `Nouvelle zone, ${modal.stadium.name}`}
          fields={modal.kind === "stadium" ? STADIUM_FIELDS : ZONE_FIELDS}
          initial={modal.kind === "stadium" ? modal.stadium || { name: "", city: "", address: "" } : modal.zone || { name: "", gate: "", priceMAD: "", capacity: "" }}
          hint={modal.kind === "zone" ? "Nord, Sud et Centrale s'affichent sur le plan interactif. Les autres noms restent sélectionnables dans la liste." : undefined}
          onSubmit={submit}
          onClose={() => setModal(null)}
        />
      )}
      <ConfirmModal open={!!removing} title={removing?.kind === "stadium" ? "Supprimer ce stade" : "Supprimer cette zone"} confirmLabel="Supprimer" danger busy={busy} error={removeError} onConfirm={remove} onClose={() => setRemoving(null)}>
        <p><strong>{removing?.item?.name}</strong></p>
        <p className="text-muted">{removing?.kind === "stadium" ? "Le stade et toutes ses zones seront supprimés. Impossible si des matchs lui sont rattachés." : "Impossible si des commandes ont déjà été passées sur cette zone."}</p>
      </ConfirmModal>
    </>
  );
}
