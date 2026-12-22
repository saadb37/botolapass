import { useEffect, useState } from "react";
import api from "../../api/client";
import TeamCrest from "../../components/TeamCrest";
import ConfirmModal from "../../components/admin/ConfirmModal";
import { Badge, Button, EmptyState, ErrorNote, Field, Modal, PageHeader, Skeleton } from "../../components/ui";
import { table, tableWrap, td, th, num } from "../../components/admin/tableStyles";
import { errMsg } from "../../lib/api";
import { fmtInt, fmtMAD } from "../../lib/format";
import { useToast } from "../../lib/toastContext";
import { useFetch } from "../../lib/useFetch";
import LogoField from "../../components/LogoField";
import { useClubLogos } from "../../lib/clubLogos";

const EMPTY = { logo: "", name: "", short: "", email: "", password: "", stadiumName: "", stadiumCity: "", stadiumAddress: "" };

function ClubForm({ editing, onClose, onSaved }) {
  const toast = useToast();
  const { reload: reloadLogos } = useClubLogos();
  const [form, setForm] = useState(
    editing ? { ...EMPTY, logo: editing.logo || "", name: editing.name, short: editing.short || "", email: editing.email || "" } : EMPTY
  );
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async () => {
    const v = {};
    if (!form.name.trim()) v.name = "Indique le nom du club.";
    if (!editing && !form.logo) v.logo = "Ajoute le logo officiel du club.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) v.email = "Indique un email valide.";
    if (!editing) {
      if (form.password.length < 6) v.password = "6 caractères minimum.";
      if (!form.stadiumName.trim()) v.stadiumName = "Indique le nom du stade.";
      if (!form.stadiumCity.trim()) v.stadiumCity = "Indique la ville du stade.";
    }
    setErrors(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    setError("");
    try {
      if (editing) {
        await api.put(`/admin/clubs/${editing._id}`, { name: form.name, short: form.short, email: form.email, logo: form.logo });
      } else {
        await api.post("/admin/clubs", {
          name: form.name,
          short: form.short,
          logo: form.logo,
          email: form.email,
          password: form.password,
          stadium: { name: form.stadiumName, city: form.stadiumCity, address: form.stadiumAddress },
        });
      }
      toast.success(editing ? "Club modifié" : "Compte club créé");
      reloadLogos();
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
      title={editing ? `Modifier ${editing.name}` : "Nouveau club"}
      wide
      footer={<><Button variant="outline" onClick={onClose} disabled={busy}>Annuler</Button><Button onClick={save} loading={busy}>{editing ? "Enregistrer" : "Créer le compte"}</Button></>}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><LogoField name={form.name} value={form.logo} onChange={(logo) => setForm({ ...form, logo })} disabled={busy} required={!editing} error={errors.logo} /></div>
        <Field label="Nom du club" value={form.name} onChange={set("name")} error={errors.name} />
        <Field label="Sigle" value={form.short} onChange={set("short")} maxLength={5} hint="3 à 5 lettres, par exemple RCA." />
        <Field className={editing ? "sm:col-span-2" : ""} label="Email de connexion" type="email" value={form.email} onChange={set("email")} error={errors.email} />
        {!editing && (
          <>
            <Field label="Mot de passe provisoire" type="text" autoComplete="off" value={form.password} onChange={set("password")} error={errors.password} hint="Transmets-le au club, il pourra être réinitialisé." />
            <Field label="Nom du stade" value={form.stadiumName} onChange={set("stadiumName")} error={errors.stadiumName} />
            <Field label="Ville" value={form.stadiumCity} onChange={set("stadiumCity")} error={errors.stadiumCity} />
            <Field className="sm:col-span-2" label="Adresse du stade" value={form.stadiumAddress} onChange={set("stadiumAddress")} />
            <p className="text-sm text-muted sm:col-span-2">Trois zones de départ (Nord, Sud, Centrale) sont créées. Le club règle ensuite ses prix et ses places depuis son espace.</p>
          </>
        )}
      </div>
      {error && <ErrorNote className="mt-4">{error}</ErrorNote>}
    </Modal>
  );
}

function PasswordModal({ club, onClose }) {
  const toast = useToast();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (password.length < 6) return setError("6 caractères minimum.");
    setBusy(true);
    try {
      await api.post(`/admin/clubs/${club._id}/reset-password`, { password });
      toast.success("Mot de passe réinitialisé");
      onClose();
    } catch (e) {
      setError(errMsg(e, "Réinitialisation impossible."));
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={onClose} title={`Mot de passe de ${club.name}`} footer={<><Button variant="outline" onClick={onClose} disabled={busy}>Annuler</Button><Button onClick={save} loading={busy}>Réinitialiser</Button></>}>
      <Field label="Nouveau mot de passe" type="text" autoComplete="off" value={password} onChange={(e) => setPassword(e.target.value)} error={error} hint="Le club se connecte avec cet email et ce mot de passe." />
    </Modal>
  );
}

export default function Clubs() {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch("/admin/clubs");
  const [form, setForm] = useState(null); // {} create | club edit
  const [pwd, setPwd] = useState(null);
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    document.title = "Clubs, administration BotolaPass";
  }, []);

  const toggle = async () => {
    setBusy(true);
    setActionError("");
    try {
      await api.patch(`/admin/clubs/${target._id}/status`, { isActive: !target.isActive });
      toast.success(target.isActive ? "Compte club désactivé" : "Compte club réactivé");
      setTarget(null);
      reload();
    } catch (e) {
      setActionError(errMsg(e, "Modification impossible."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Clubs"
        subtitle="Chaque club a son compte, son stade et ses matchs. Il ne voit que ses propres ventes."
        actions={<Button icon="plus" onClick={() => setForm({})}>Nouveau club</Button>}
      />
      {error && <ErrorNote onRetry={reload}>{error}</ErrorNote>}
      {loading && !data && <Skeleton className="h-96 w-full" />}
      {data && data.length === 0 && <EmptyState icon="shield" title="Aucun club" action={<Button onClick={() => setForm({})}>Créer le premier club</Button>}>Crée un compte pour chaque club : il pourra programmer ses matchs et suivre ses ventes.</EmptyState>}
      {data && data.length > 0 && (
        <div className={tableWrap}>
          <table className={table}>
            <caption className="sr-only">Clubs</caption>
            <thead><tr>
              <th className={th} scope="col">Club</th><th className={th} scope="col">Stade</th>
              <th className={`${th} ${num}`} scope="col">Matchs</th><th className={`${th} ${num}`} scope="col">Billets vendus</th>
              <th className={`${th} ${num}`} scope="col">Revenus</th><th className={th} scope="col">Compte</th><th className={th} scope="col"><span className="sr-only">Actions</span></th>
            </tr></thead>
            <tbody>
              {data.map((c) => (
                <tr key={c._id} className="group">
                  <td className={td}>
                    <div className="flex items-center gap-3">
                      <TeamCrest name={c.name} size={28} logo={c.logo || undefined} />
                      <div className="min-w-0"><p className="font-semibold">{c.name}</p><p className="truncate text-sm text-muted">{c.email}</p></div>
                    </div>
                  </td>
                  <td className={`${td} min-w-56`}>{c.stadium?.name}<p className="text-sm text-muted">{c.stadium?.city}, {fmtInt(c.capacity)} places</p></td>
                  <td className={`${td} ${num}`}>{c.matchesCount}</td>
                  <td className={`${td} ${num}`}>{fmtInt(c.sold)}</td>
                  <td className={`${td} ${num} whitespace-nowrap font-semibold text-gold-300`}>{fmtMAD(c.revenueMAD)}</td>
                  <td className={td}>{c.isActive ? <Badge tone="good">Actif</Badge> : <Badge tone="bad">Désactivé</Badge>}</td>
                  <td className={`${td} whitespace-nowrap text-right`}>
                    <Button variant="ghost" size="sm" onClick={() => setForm(c)} aria-label={`Modifier ${c.name}`}>Modifier</Button>
                    <Button variant="ghost" size="sm" onClick={() => setPwd(c)} aria-label={`Réinitialiser le mot de passe de ${c.name}`}>Mot de passe</Button>
                    <Button variant={c.isActive ? "danger" : "outline"} size="sm" onClick={() => { setTarget(c); setActionError(""); }}>{c.isActive ? "Désactiver" : "Réactiver"}</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {form && <ClubForm editing={form._id ? form : null} onClose={() => setForm(null)} onSaved={() => { setForm(null); reload(); }} />}
      {pwd && <PasswordModal club={pwd} onClose={() => setPwd(null)} />}
      <ConfirmModal open={!!target} title={target?.isActive ? "Désactiver ce club" : "Réactiver ce club"} confirmLabel={target?.isActive ? "Désactiver" : "Réactiver"} danger={target?.isActive} busy={busy} error={actionError} onConfirm={toggle} onClose={() => setTarget(null)}>
        <p><strong>{target?.name}</strong></p>
        <p className="text-muted">{target?.isActive ? "Le compte du club ne peut plus se connecter. Ses matchs et ses ventes restent visibles pour les supporters et les billets déjà émis restent valides." : "Le club pourra de nouveau se connecter et gérer ses matchs."}</p>
      </ConfirmModal>
    </>
  );
}
