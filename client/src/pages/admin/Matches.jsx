import { useEffect, useState } from "react";
import api from "../../api/client";
import TeamCrest from "../../components/TeamCrest";
import ConfirmModal from "../../components/admin/ConfirmModal";
import { Button, EmptyState, ErrorNote, Field, Meter, Modal, PageHeader, Segmented, Skeleton, StatusBadge } from "../../components/ui";
import { table, tableWrap, td, th, num } from "../../components/admin/tableStyles";
import { errMsg } from "../../lib/api";
import { fmtDayShort, fmtInt, fmtMAD, fmtTime } from "../../lib/format";
import { useToast } from "../../lib/toastContext";
import { useFetch } from "../../lib/useFetch";
import { useSpace } from "../../lib/space";
import { useAuth } from "../../context/AuthContext";

const COMPETITIONS = ["Botola Pro Inwi", "Coupe du Trône"];
const STATUSES = [["SCHEDULED", "Programmé"], ["OPEN", "Billetterie ouverte"], ["CLOSED", "Billetterie fermée"], ["FINISHED", "Terminé"]];
const norm = (s = "") => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// <input type="datetime-local"> wants local time without a zone: "2026-12-20T20:00"
const toLocalInput = (iso) => {
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

const EMPTY = { competition: COMPETITIONS[0], awayTeam: "", kickoffAt: "", status: "SCHEDULED" };

// The home team and the stadium are the club's own: they are shown, never typed.
function MatchForm({ editing, base, homeName, clubs, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(editing ? { competition: editing.competition, awayTeam: editing.awayTeam, kickoffAt: toLocalInput(editing.kickoffAt), status: editing.status } : EMPTY);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const home = editing ? editing.homeTeam : homeName;

  const save = async () => {
    const v = {};
    if (!form.awayTeam.trim()) v.awayTeam = "Indique l'équipe visiteuse.";
    if (home && norm(home) === norm(form.awayTeam.trim())) v.awayTeam = "L'adversaire doit être une autre équipe.";
    if (!form.kickoffAt) v.kickoffAt = "Choisis la date et l'heure du coup d'envoi.";
    setErrors(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    setError("");
    try {
      const body = { ...form, awayTeam: form.awayTeam.trim(), kickoffAt: new Date(form.kickoffAt).toISOString() };
      if (editing) await api.put(`${base}/matches/${editing._id}`, body);
      else await api.post(`${base}/matches`, body);
      toast.success(editing ? "Match modifié" : "Match créé");
      onSaved();
    } catch (e) {
      setError(errMsg(e, "Enregistrement impossible."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? "Modifier le match" : "Nouveau match"}
      wide
      footer={<><Button variant="outline" onClick={onClose} disabled={busy}>Annuler</Button><Button onClick={save} loading={busy}>{editing ? "Enregistrer" : "Créer le match"}</Button></>}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2 flex items-center gap-3 rounded-lg border border-line bg-field px-4 py-3">
          <TeamCrest name={home || "-"} size={30} />
          <p><span className="text-muted">À domicile :</span> <strong>{home}</strong></p>
        </div>
        <Field className="sm:col-span-2" label="Compétition" as="select" value={form.competition} onChange={set("competition")}>
          {COMPETITIONS.map((c) => <option key={c}>{c}</option>)}
        </Field>
        <Field label="Équipe visiteuse" list="away-teams" value={form.awayTeam} onChange={set("awayTeam")} error={errors.awayTeam} autoComplete="off" />
        <datalist id="away-teams">{clubs.filter((c) => norm(c.name) !== norm(home || "")).map((c) => <option key={c._id} value={c.name} />)}</datalist>
        <Field label="Coup d'envoi" type="datetime-local" value={form.kickoffAt} onChange={set("kickoffAt")} error={errors.kickoffAt} />
        <Field className="sm:col-span-2" label="Statut de la billetterie" as="select" value={form.status} onChange={set("status")}>
          {STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </Field>
      </div>
      {error && <ErrorNote className="mt-4">{error}</ErrorNote>}
    </Modal>
  );
}

export default function Matches() {
  const toast = useToast();
  const { base, isClub } = useSpace();
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(`${base}/matches`);
  const clubs = useFetch("/clubs");
  const mine = useFetch("/club/me", undefined, isClub);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [form, setForm] = useState(null); // null | {} (create) | match (edit)
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  const [removeError, setRemoveError] = useState("");

  useEffect(() => {
    document.title = isClub ? "Mes matchs, espace club BotolaPass" : "Matchs, administration BotolaPass";
  }, [isClub]);

  const rows = (data || []).filter((m) => (status === "ALL" || m.status === status) && (!search || norm(`${m.homeTeam} ${m.awayTeam}`).includes(norm(search))));

  const remove = async () => {
    setBusy(true);
    setRemoveError("");
    try {
      const res = await api.delete(`${base}/matches/${removing._id}`);
      toast.success(res.data.data.archived ? "Match archivé : la billetterie est fermée" : "Match supprimé");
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
      <PageHeader
        title={isClub ? "Mes matchs" : "Matchs"}
        subtitle={isClub ? "Tes matchs à domicile, le statut de la billetterie et tes ventes." : "Tous les matchs. Chaque club programme les siens : tu peux fermer la billetterie ou retirer un match."}
        actions={isClub && <Button icon="plus" onClick={() => setForm({})} disabled={!mine.data?.zones?.length}>Nouveau match</Button>}
      />
      {isClub && mine.data && mine.data.zones.length === 0 && <ErrorNote className="mb-4">Ajoute d'abord des zones à ton stade, dans « Mon stade », pour pouvoir vendre des billets.</ErrorNote>}

      <div className="mb-5 flex flex-wrap items-end gap-4">
        <Field className="w-full sm:w-72" label="Rechercher une équipe" type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
        <Segmented label="Statut" value={status} onChange={setStatus} options={[{ value: "ALL", label: "Tous" }, { value: "OPEN", label: "Ouverts" }, { value: "SCHEDULED", label: "Programmés" }, { value: "FINISHED", label: "Terminés" }]} />
      </div>

      {error && <ErrorNote onRetry={reload}>{error}</ErrorNote>}
      {loading && <Skeleton className="h-72 w-full" />}
      {!loading && !error && rows.length === 0 && (
        <EmptyState icon="calendar" title={data?.length ? "Aucun match trouvé" : "Aucun match"} action={!data?.length && isClub && <Button onClick={() => setForm({})}>Créer le premier match</Button>}>
          {data?.length ? "Modifie la recherche ou le statut sélectionné." : isClub ? "Programme un match à domicile pour ouvrir la billetterie." : "Aucun club n'a encore programmé de match."}
        </EmptyState>
      )}
      {rows.length > 0 && (
        <div className={tableWrap}>
          <table className={table}>
            <caption className="sr-only">Liste des matchs</caption>
            <thead><tr>
              <th className={th} scope="col">Match</th><th className={th} scope="col">Coup d'envoi</th><th className={th} scope="col">Stade</th>
              <th className={th} scope="col">Ventes</th><th className={`${th} ${num}`} scope="col">Revenus</th><th className={th} scope="col">Statut</th><th className={th} scope="col"><span className="sr-only">Actions</span></th>
            </tr></thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m._id}>
                  <td className={td}>
                    <div className="flex items-center gap-3"><div className="flex -space-x-1"><TeamCrest name={m.homeTeam} size={26} /><TeamCrest name={m.awayTeam} size={26} /></div>
                      <div><p className="font-semibold">{m.homeTeam} contre {m.awayTeam}</p><p className="text-sm text-muted">{m.competition}</p></div></div>
                  </td>
                  <td className={`${td} whitespace-nowrap`}>{fmtDayShort(m.kickoffAt)}<p className="text-sm text-muted">{fmtTime(m.kickoffAt)}</p></td>
                  <td className={td}>{m.stadium?.name}<p className="text-sm text-muted">{m.stadium?.city}</p></td>
                  <td className={`${td} min-w-40`}><Meter value={m.fillRate / 100} label="Ventes" /><p className="mt-1 text-sm text-muted tnum">{fmtInt(m.sold)} sur {fmtInt(m.capacity)} ({m.fillRate} %)</p></td>
                  <td className={`${td} ${num} font-semibold`}>{fmtMAD(m.revenueMAD)}</td>
                  <td className={td}><StatusBadge kind="match" value={m.status} /></td>
                  <td className={`${td} whitespace-nowrap text-right`}>
                    <Button variant="ghost" size="sm" icon="edit" onClick={() => setForm(m)} aria-label={`Modifier ${m.homeTeam} contre ${m.awayTeam}`}>Modifier</Button>
                    <Button variant="ghost" size="sm" icon="trash" onClick={() => { setRemoving(m); setRemoveError(""); }} aria-label={`Retirer ${m.homeTeam} contre ${m.awayTeam}`}>Retirer</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {form && <MatchForm editing={form._id ? form : null} base={base} homeName={user?.club?.name} clubs={clubs.data || []} onClose={() => setForm(null)} onSaved={() => { setForm(null); reload(); }} />}
      <ConfirmModal open={!!removing} title="Retirer ce match" confirmLabel="Retirer le match" danger busy={busy} error={removeError} onConfirm={remove} onClose={() => setRemoving(null)}>
        <p><strong>{removing?.homeTeam} contre {removing?.awayTeam}</strong></p>
        <p className="text-muted">Si des commandes existent déjà, le match est archivé : la billetterie est fermée et l'historique des ventes est conservé. Sinon, le match est supprimé définitivement.</p>
      </ConfirmModal>
    </>
  );
}
