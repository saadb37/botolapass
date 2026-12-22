import { useEffect, useState } from "react";
import StadiumMap from "../../components/StadiumMap";
import { Reveal } from "../../components/motion";
import LogoField from "../../components/LogoField";
import { useClubLogos } from "../../lib/clubLogos";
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
  { name: "name", label: "Nom de la zone", required: true, hint: "Nord, Sud et Centrale s'affichent sur le plan interactif." },
  { name: "gate", label: "Portail", hint: "Affiché sur le billet, par exemple N1." },
  { name: "priceMAD", label: "Prix du billet (MAD)", type: "number", min: 0, required: true },
  { name: "capacity", label: "Nombre de places", type: "number", min: 1, required: true },
];

export default function Stadium() {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch("/club/me");
  const { reload: reloadLogos } = useClubLogos();
  const [logoBusy, setLogoBusy] = useState(false);

  const saveLogo = async (logo) => {
    setLogoBusy(true);
    try {
      await api.put("/club/logo", { logo });
      toast.success(logo ? "Logo enregistré" : "Logo retiré");
      reloadLogos();
      reload();
    } catch (e) {
      toast.error(errMsg(e, "Enregistrement du logo impossible."));
    } finally {
      setLogoBusy(false);
    }
  };
  const [modal, setModal] = useState(null); // { kind: 'stadium' | 'zone', zone? }
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  const [removeError, setRemoveError] = useState("");

  useEffect(() => {
    document.title = "Mon stade, espace club BotolaPass";
  }, []);

  const done = (msg) => {
    toast.success(msg);
    setModal(null);
    reload();
  };

  const submit = async (form) => {
    if (modal.kind === "stadium") {
      await api.put("/club/stadium", form);
      done("Stade modifié");
    } else {
      const body = { ...form, priceMAD: Number(form.priceMAD), capacity: Number(form.capacity) };
      if (modal.zone) await api.put(`/club/zones/${modal.zone._id}`, body);
      else await api.post("/club/zones", body);
      done(modal.zone ? "Zone modifiée" : "Zone ajoutée");
    }
  };

  const remove = async () => {
    setBusy(true);
    setRemoveError("");
    try {
      await api.delete(`/club/zones/${removing._id}`);
      toast.success("Zone supprimée");
      setRemoving(null);
      reload();
    } catch (e) {
      setRemoveError(errMsg(e, "Suppression impossible."));
    } finally {
      setBusy(false);
    }
  };

  const st = data?.stadium;
  const zones = data?.zones || [];
  const preview = zones.map((z) => ({ ...z, remaining: z.capacity }));

  return (
    <>
      <PageHeader
        title="Mon stade"
        subtitle="Les tribunes de ton stade, leur prix et leur nombre de places. Chaque match que tu programmes les utilise."
        actions={<Button variant="outline" icon="edit" onClick={() => setModal({ kind: "stadium" })} disabled={!st}>Modifier le stade</Button>}
      />
      {error && <ErrorNote onRetry={reload}>{error}</ErrorNote>}
      {loading && !data && <Skeleton className="h-72 w-full" />}

      {data && (
        <div className="grid gap-8 xl:grid-cols-[1.2fr_1fr]">
          <div>
            <Reveal className="rounded-xl border border-line bg-card p-5">
              <h2 className="font-display text-4xl font-extrabold leading-none text-white">{st?.name}</h2>
              <p className="mt-1 text-muted">{st?.city}{st?.address ? `, ${st.address}` : ""}</p>
              <p className="mt-3 font-display text-3xl font-extrabold text-gold-300 tnum">{fmtInt(data.capacity)} <span className="text-lg font-bold text-muted">places au total</span></p>
            </Reveal>

            <Reveal className="mt-6 rounded-xl border border-line bg-card p-5">
              <LogoField name={data.club.name} value={data.club.logo || ""} onChange={saveLogo} disabled={logoBusy} />
            </Reveal>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-3xl font-extrabold leading-none text-white">Zones et prix</h2>
              <Button size="sm" icon="plus" onClick={() => setModal({ kind: "zone" })}>Ajouter une zone</Button>
            </div>
            {zones.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-gold-400/30 p-5 text-muted">Aucune zone : tu ne peux pas vendre de billets tant que tu n'en as pas ajouté une.</p>
            ) : (
              <div className={`${tableWrap} mt-4`}>
                <table className={table}>
                  <caption className="sr-only">Zones de {st?.name}</caption>
                  <thead><tr><th className={th} scope="col">Zone</th><th className={th} scope="col">Portail</th><th className={`${th} ${num}`} scope="col">Prix</th><th className={`${th} ${num}`} scope="col">Places</th><th className={th} scope="col"><span className="sr-only">Actions</span></th></tr></thead>
                  <tbody>
                    {zones.map((z) => (
                      <tr key={z._id} className="group">
                        <td className={`${td} font-semibold`}>{z.name}</td>
                        <td className={td}>{z.gate || "-"}</td>
                        <td className={`${td} ${num}`}>{fmtMAD(z.priceMAD)}</td>
                        <td className={`${td} ${num}`}>{fmtInt(z.capacity)}</td>
                        <td className={`${td} whitespace-nowrap text-right`}>
                          <Button variant="ghost" size="sm" icon="edit" onClick={() => setModal({ kind: "zone", zone: z })} aria-label={`Modifier la zone ${z.name}`}>Modifier</Button>
                          <Button variant="ghost" size="sm" icon="trash" onClick={() => { setRemoving(z); setRemoveError(""); }} aria-label={`Supprimer la zone ${z.name}`}>Supprimer</Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <Reveal delay={1} className="self-start rounded-xl border border-line bg-card p-4 sm:p-6">
            <h2 className="mb-3 font-display text-3xl font-extrabold leading-none text-white">Plan vu par les supporters</h2>
            <StadiumMap zones={preview} selectedId={null} onSelect={() => {}} />
          </Reveal>
        </div>
      )}

      {modal && (
        <FormModal
          title={modal.kind === "stadium" ? "Modifier le stade" : modal.zone ? `Modifier la zone ${modal.zone.name}` : "Nouvelle zone"}
          fields={modal.kind === "stadium" ? STADIUM_FIELDS : ZONE_FIELDS}
          initial={modal.kind === "stadium" ? { name: st.name, city: st.city, address: st.address || "" } : modal.zone || { name: "", gate: "", priceMAD: "", capacity: "" }}
          onSubmit={submit}
          onClose={() => setModal(null)}
        />
      )}
      <ConfirmModal open={!!removing} title="Supprimer cette zone" confirmLabel="Supprimer" danger busy={busy} error={removeError} onConfirm={remove} onClose={() => setRemoving(null)}>
        <p><strong>{removing?.name}</strong></p>
        <p className="text-muted">Impossible si des commandes ont déjà été passées sur cette zone.</p>
      </ConfirmModal>
    </>
  );
}
