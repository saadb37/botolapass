import { useEffect, useState } from "react";
import api from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import ConfirmModal from "../../components/admin/ConfirmModal";
import { Badge, Button, EmptyState, ErrorNote, Field, PageHeader, Skeleton, StatusBadge } from "../../components/ui";
import { table, tableWrap, td, th, num } from "../../components/admin/tableStyles";
import { errMsg } from "../../lib/api";
import { fmtDate, initials } from "../../lib/format";
import { useToast } from "../../lib/toastContext";
import { useFetch } from "../../lib/useFetch";

export default function Users() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const { data, loading, error, reload } = useFetch("/admin/users", search ? { search } : undefined);
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    document.title = "Utilisateurs, administration BotolaPass";
  }, []);
  useEffect(() => {
    const t = setTimeout(() => setSearch(input.trim()), 350);
    return () => clearTimeout(t);
  }, [input]);

  const toggle = async () => {
    setBusy(true);
    setActionError("");
    try {
      await api.patch(`/admin/users/${target._id}/status`, { isActive: !target.isActive });
      toast.success(target.isActive ? "Compte désactivé" : "Compte réactivé");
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
      <PageHeader title="Utilisateurs" subtitle="Les comptes supporters et administrateurs. Un compte désactivé ne peut plus se connecter." />
      <Field className="mb-5 w-full sm:w-80" label="Rechercher" type="search" placeholder="Nom, email, téléphone ou CIN" value={input} onChange={(e) => setInput(e.target.value)} />

      {error && <ErrorNote onRetry={reload}>{error}</ErrorNote>}
      {loading && !data && <Skeleton className="h-96 w-full" />}
      {data && data.length === 0 && <EmptyState icon="users" title="Aucun utilisateur trouvé">Vérifie l'orthographe ou cherche avec un autre critère.</EmptyState>}
      {data && data.length > 0 && (
        <div className={`${tableWrap} ${loading ? "opacity-60" : ""}`}>
          <table className={table}>
            <caption className="sr-only">Utilisateurs</caption>
            <thead><tr>
              <th className={th} scope="col">Utilisateur</th><th className={th} scope="col">Téléphone</th><th className={th} scope="col">CIN</th>
              <th className={`${th} ${num}`} scope="col">Commandes</th><th className={`${th} ${num}`} scope="col">Billets</th><th className={th} scope="col">Inscrit le</th><th className={th} scope="col">Statut</th><th className={th} scope="col"><span className="sr-only">Action</span></th>
            </tr></thead>
            <tbody>
              {data.map((u) => {
                const self = u._id === me?.id || u._id === me?._id;
                return (
                  <tr key={u._id}>
                    <td className={td}>
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-atlas-100 font-display text-lg font-extrabold text-atlas-900">{initials(u.name)}</span>
                        <div className="min-w-0"><p className="flex items-center gap-2 font-semibold">{u.name}{u.role === "ADMIN" && <Badge tone="dark" dot={false}>Admin</Badge>}</p><p className="truncate text-sm text-muted">{u.email}</p></div>
                      </div>
                    </td>
                    <td className={`${td} whitespace-nowrap tnum`}>{u.phone}</td>
                    <td className={td}>{u.cin}</td>
                    <td className={`${td} ${num}`}>{u.ordersCount}</td>
                    <td className={`${td} ${num}`}>{u.ticketsCount}</td>
                    <td className={`${td} whitespace-nowrap`}>{fmtDate(u.createdAt)}</td>
                    <td className={td}><StatusBadge kind="user" value={u.isActive} /></td>
                    <td className={`${td} text-right`}>
                      <Button variant={u.isActive ? "danger" : "outline"} size="sm" disabled={self} title={self ? "Tu ne peux pas désactiver ton propre compte." : undefined} onClick={() => { setTarget(u); setActionError(""); }}>
                        {u.isActive ? "Désactiver" : "Réactiver"}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal open={!!target} title={target?.isActive ? "Désactiver ce compte" : "Réactiver ce compte"} confirmLabel={target?.isActive ? "Désactiver" : "Réactiver"} danger={target?.isActive} busy={busy} error={actionError} onConfirm={toggle} onClose={() => setTarget(null)}>
        <p><strong>{target?.name}</strong>, {target?.email}</p>
        <p className="text-muted">{target?.isActive ? "Cette personne ne pourra plus se connecter ni réserver. Ses billets déjà émis restent valides." : "Cette personne pourra de nouveau se connecter et réserver."}</p>
      </ConfirmModal>
    </>
  );
}
