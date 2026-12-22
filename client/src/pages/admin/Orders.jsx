import { useEffect, useState } from "react";
import { Button, EmptyState, ErrorNote, Field, PageHeader, Segmented, Skeleton, StatusBadge } from "../../components/ui";
import { table, tableWrap, td, th, num } from "../../components/admin/tableStyles";
import { fmtDateTime, fmtInt, fmtMAD } from "../../lib/format";
import { useFetch } from "../../lib/useFetch";
import { useSpace } from "../../lib/space";
import TeamCrest from "../../components/TeamCrest";

const LIMIT = 20;
const FILTERS = [["", "Toutes"], ["PENDING", "En attente"], ["CONFIRMED", "Confirmées"], ["CANCELLED", "Annulées"], ["EXPIRED", "Expirées"], ["FAILED", "Échec"]];

export default function Orders() {
  const { base, isClub } = useSpace();
  const [status, setStatus] = useState("");
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    document.title = isClub ? "Commandes, espace club BotolaPass" : "Commandes, administration BotolaPass";
  }, [isClub]);
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(input.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [input]);

  const { data, meta, loading, error, reload } = useFetch(`${base}/orders`, { page, limit: LIMIT, ...(status && { status }), ...(search && { search }) });
  const pages = Math.max(1, Math.ceil((meta?.total || 0) / LIMIT));

  return (
    <>
      <PageHeader title="Commandes" subtitle={isClub ? "Les réservations faites pour tes matchs et l'état de leur paiement CTM." : "Toutes les réservations des supporters et l'état de leur paiement CTM."} />
      <div className="mb-5 flex flex-wrap items-end gap-4">
        <Field className="w-full sm:w-80" label="Rechercher" type="search" placeholder={isClub ? "Nom, email, téléphone ou référence" : "Référence de paiement ou équipe"} value={input} onChange={(e) => setInput(e.target.value)} />
        <Segmented label="Statut" value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={FILTERS.map(([value, label]) => ({ value, label }))} />
      </div>

      {error && <ErrorNote onRetry={reload}>{error}</ErrorNote>}
      {loading && !data && <Skeleton className="h-96 w-full" />}
      {data && data.length === 0 && <EmptyState icon="receipt" title="Aucune commande trouvée">Modifie la recherche ou le statut sélectionné.</EmptyState>}
      {data && data.length > 0 && (
        <div className={`${tableWrap} ${loading ? "opacity-60" : ""}`} aria-busy={loading}>
          <table className={table}>
            <caption className="sr-only">Commandes</caption>
            <thead><tr>
              <th className={th} scope="col">Date</th><th className={th} scope="col">{isClub ? "Client" : "Club"}</th><th className={th} scope="col">Match</th><th className={th} scope="col">Zone</th>
              <th className={`${th} ${num}`} scope="col">Total</th><th className={th} scope="col">Paiement</th><th className={th} scope="col">Statut</th>
            </tr></thead>
            <tbody>
              {data.map((o) => (
                <tr key={o._id}>
                  <td className={`${td} whitespace-nowrap`}>{fmtDateTime(o.createdAt)}</td>
                  {isClub ? (
                    <td className={td}><p className="font-semibold">{o.user?.name || "Compte supprimé"}</p><p className="text-sm text-muted">{o.user?.email}</p></td>
                  ) : (
                    <td className={td}><span className="inline-flex items-center gap-2 font-semibold"><TeamCrest name={o.match?.homeTeam || "-"} size={22} />{o.match?.homeTeam}</span></td>
                  )}
                  <td className={td}>{o.match?.homeTeam} contre {o.match?.awayTeam}</td>
                  <td className={`${td} whitespace-nowrap`}>{o.zone?.name} × {o.quantity}</td>
                  <td className={`${td} ${num} font-semibold`}>{fmtMAD(o.totalMAD)}</td>
                  <td className={td}>{o.payment ? <><StatusBadge kind="payment" value={o.payment.status} /><p className="mt-1 text-sm text-muted tnum">{o.payment.reference}</p></> : "-"}</td>
                  <td className={td}><StatusBadge kind="order" value={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {meta && meta.total > 0 && (
        <nav className="mt-4 flex flex-wrap items-center justify-between gap-3" aria-label="Pagination">
          <p className="text-muted tnum">Page {page} sur {pages}, {fmtInt(meta.total)} commande{meta.total > 1 ? "s" : ""}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Précédent</Button>
            <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>Suivant</Button>
          </div>
        </nav>
      )}
    </>
  );
}
