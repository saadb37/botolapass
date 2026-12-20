import { useEffect, useState } from "react";
import TeamCrest from "../../components/TeamCrest";
import BarChart from "../../components/admin/BarChart";
import { EmptyState, ErrorNote, Meter, PageHeader, Segmented, Skeleton } from "../../components/ui";
import OrdersTable from "../../components/admin/OrdersTable";
import { fmtDayShort, fmtInt, fmtMAD } from "../../lib/format";
import { useFetch } from "../../lib/useFetch";

const STATUS_COLORS = { CONFIRMED: "#1d7554", PENDING: "#ffc933", CANCELLED: "#9aa9a1", EXPIRED: "#cbd5cf", FAILED: "#c8102e" };
const STATUS_LABELS = { CONFIRMED: "Confirmées", PENDING: "En attente", CANCELLED: "Annulées", EXPIRED: "Expirées", FAILED: "Échec" };

function Kpi({ label, value, note }) {
  return (
    <div className="px-5 py-5">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 whitespace-nowrap font-display text-5xl font-extrabold leading-none text-atlas-900 tnum">{value}</dd>
      {note && <p className="mt-1.5 text-sm text-muted">{note}</p>}
    </div>
  );
}

export default function Dashboard() {
  const { data: s, loading, error, reload } = useFetch("/admin/stats");
  const [metric, setMetric] = useState("tickets");

  useEffect(() => {
    document.title = "Tableau de bord, administration BotolaPass";
  }, []);

  if (error) return (<><PageHeader title="Tableau de bord" /><ErrorNote onRetry={reload}>{error}</ErrorNote></>);
  if (loading || !s) {
    return (
      <div aria-busy="true" aria-label="Chargement du tableau de bord">
        <PageHeader title="Tableau de bord" />
        <Skeleton className="h-28 w-full" />
        <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]"><Skeleton className="h-80" /><Skeleton className="h-80" /></div>
      </div>
    );
  }

  const totalOrders = Math.max(1, s.ordersTotal);
  const noSales = s.salesByDay.every((d) => d.tickets === 0);

  return (
    <>
      <PageHeader title="Tableau de bord" subtitle="Ventes des 14 derniers jours et matchs à surveiller." />

      <dl className="grid divide-y divide-line overflow-hidden rounded-sm border border-line bg-white sm:grid-cols-2 sm:divide-y-0 sm:[&>*]:border-b sm:[&>*]:border-line lg:grid-cols-5 lg:divide-x lg:[&>*]:border-b-0">
        <Kpi label="Revenus" value={<>{fmtInt(s.revenueMAD)} <span className="text-2xl">MAD</span></>} note="Commandes confirmées" />
        <Kpi label="Billets vendus" value={fmtInt(s.ticketsSold)} />
        <Kpi label="Commandes" value={fmtInt(s.ordersTotal)} note={`${fmtInt(s.ordersByStatus.CONFIRMED)} confirmées`} />
        <Kpi label="Matchs à venir" value={fmtInt(s.upcomingMatches)} note={`${fmtInt(s.usersCount)} utilisateurs inscrits`} />
        <Kpi label="Remplissage" value={`${s.fillRate} %`} note="Sur les matchs à venir" />
      </dl>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="rounded-sm border border-line bg-white p-5" aria-labelledby="sales-title">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="sales-title" className="font-display text-3xl font-extrabold leading-none text-atlas-900">Ventes par jour</h2>
            <Segmented label="Indicateur" value={metric} onChange={setMetric} options={[{ value: "tickets", label: "Billets" }, { value: "revenue", label: "Revenus" }]} />
          </div>
          {noSales ? <EmptyState icon="trend" title="Aucune vente sur la période">Les ventes confirmées apparaîtront ici jour après jour.</EmptyState> : <BarChart data={s.salesByDay} metric={metric} />}
        </section>

        <section className="rounded-sm border border-line bg-white p-5" aria-labelledby="top-title">
          <h2 id="top-title" className="font-display text-3xl font-extrabold leading-none text-atlas-900">Matchs à remplir</h2>
          {s.topMatches.length === 0 ? (
            <p className="mt-4 text-muted">Aucun match à venir.</p>
          ) : (
            <ul className="mt-4 space-y-5">
              {s.topMatches.map((m) => (
                <li key={m._id}>
                  <div className="flex items-center gap-2">
                    <TeamCrest name={m.homeTeam} size={22} /><TeamCrest name={m.awayTeam} size={22} />
                    <p className="min-w-0 flex-1 truncate font-semibold">{m.homeTeam} contre {m.awayTeam}</p>
                    <p className="font-display text-xl font-extrabold tnum">{m.fillRate} %</p>
                  </div>
                  <Meter value={m.fillRate / 100} className="mt-2" label={`Remplissage ${m.homeTeam} contre ${m.awayTeam}`} />
                  <p className="mt-1 text-sm text-muted">{fmtDayShort(m.kickoffAt)}, {fmtInt(m.sold)} sur {fmtInt(m.capacity)} places, {fmtMAD(m.revenueMAD)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-sm border border-line bg-white p-5" aria-labelledby="status-title">
        <h2 id="status-title" className="font-display text-3xl font-extrabold leading-none text-atlas-900">Commandes par statut</h2>
        <div className="mt-4 flex h-4 overflow-hidden rounded-sm" role="img" aria-label={Object.keys(STATUS_LABELS).map((k) => `${STATUS_LABELS[k]} : ${s.ordersByStatus[k]}`).join(", ")}>
          {Object.keys(STATUS_LABELS).map((k) => s.ordersByStatus[k] > 0 && <div key={k} style={{ width: `${(s.ordersByStatus[k] / totalOrders) * 100}%`, background: STATUS_COLORS[k] }} />)}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {Object.keys(STATUS_LABELS).map((k) => (
            <li key={k} className="flex items-center gap-2"><span className="size-3 rounded-[2px]" style={{ background: STATUS_COLORS[k] }} aria-hidden="true" />{STATUS_LABELS[k]} <span className="font-semibold tnum">{fmtInt(s.ordersByStatus[k])}</span></li>
          ))}
        </ul>
      </section>

      <section className="mt-8" aria-labelledby="recent-title">
        <h2 id="recent-title" className="mb-3 font-display text-3xl font-extrabold leading-none text-atlas-900">Dernières commandes</h2>
        {s.recentOrders.length === 0 ? <EmptyState icon="receipt" title="Aucune commande">Les commandes passées par les supporters apparaîtront ici.</EmptyState> : <OrdersTable orders={s.recentOrders} />}
      </section>
    </>
  );
}
