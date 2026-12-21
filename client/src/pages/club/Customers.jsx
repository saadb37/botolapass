import { useEffect, useState } from "react";
import { EmptyState, ErrorNote, Field, PageHeader, Skeleton } from "../../components/ui";
import { table, tableWrap, td, th, num } from "../../components/admin/tableStyles";
import { fmtDateTime, fmtInt, fmtMAD, initials } from "../../lib/format";
import { useFetch } from "../../lib/useFetch";

export default function Customers() {
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const { data, loading, error, reload } = useFetch("/club/customers", search ? { search } : undefined);

  useEffect(() => {
    document.title = "Clients, espace club BotolaPass";
  }, []);
  useEffect(() => {
    const t = setTimeout(() => setSearch(input.trim()), 350);
    return () => clearTimeout(t);
  }, [input]);

  return (
    <>
      <PageHeader title="Clients" subtitle="Les supporters qui ont réservé pour tes matchs, du plus gros acheteur au plus petit." />
      <Field className="mb-5 w-full sm:w-80" label="Rechercher" type="search" placeholder="Nom, email ou téléphone" value={input} onChange={(e) => setInput(e.target.value)} />

      {error && <ErrorNote onRetry={reload}>{error}</ErrorNote>}
      {loading && !data && <Skeleton className="h-96 w-full" />}
      {data && data.length === 0 && <EmptyState icon="users" title={search ? "Aucun client trouvé" : "Pas encore de client"}>{search ? "Vérifie l'orthographe ou cherche avec un autre critère." : "Les supporters qui réservent pour l'un de tes matchs apparaîtront ici."}</EmptyState>}
      {data && data.length > 0 && (
        <div className={`${tableWrap} ${loading ? "opacity-60" : ""}`}>
          <table className={table}>
            <caption className="sr-only">Clients</caption>
            <thead><tr>
              <th className={th} scope="col">Client</th><th className={th} scope="col">Téléphone</th>
              <th className={`${th} ${num}`} scope="col">Commandes</th><th className={`${th} ${num}`} scope="col">Billets</th>
              <th className={`${th} ${num}`} scope="col">Dépensé</th><th className={th} scope="col">Dernière commande</th>
            </tr></thead>
            <tbody>
              {data.map((c) => (
                <tr key={c._id} className="group">
                  <td className={td}>
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gold-400/12 font-display text-lg font-extrabold text-white">{initials(c.name)}</span>
                      <div className="min-w-0"><p className="font-semibold">{c.name}</p><p className="truncate text-sm text-muted">{c.email}</p></div>
                    </div>
                  </td>
                  <td className={`${td} whitespace-nowrap tnum`}>{c.phone}</td>
                  <td className={`${td} ${num}`}>{c.ordersCount}</td>
                  <td className={`${td} ${num}`}>{c.ticketsCount}</td>
                  <td className={`${td} ${num} font-semibold text-gold-300`}>{fmtMAD(c.spentMAD)}</td>
                  <td className={`${td} whitespace-nowrap`}>{fmtDateTime(c.lastOrderAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t border-line px-4 py-3 text-sm text-muted tnum">{fmtInt(data.length)} client{data.length > 1 ? "s" : ""}</p>
        </div>
      )}
    </>
  );
}
