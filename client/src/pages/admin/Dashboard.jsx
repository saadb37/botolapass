import { useEffect, useState } from "react";
import TeamCrest from "../../components/TeamCrest";
import BarChart from "../../components/admin/BarChart";
import { EmptyState, ErrorNote, Meter, PageHeader, Segmented, Skeleton } from "../../components/ui";
import OrdersTable from "../../components/admin/OrdersTable";
import { fmtDayShort, fmtInt, fmtMAD } from "../../lib/format";
import { CountUp, Reveal } from "../../components/motion";
import { useFetch } from "../../lib/useFetch";
import { useSpace } from "../../lib/space";
import { useAuth } from "../../context/AuthContext";

function Trend({ values }) {
  const max = Math.max(1, ...values);
  return (
    <svg viewBox={`0 0 ${values.length * 8} 32`} className="h-8 w-full" preserveAspectRatio="none" role="img" aria-label="Billets vendus sur 14 jours">
      {values.map((v, i) => (
        <rect key={i} className="grow-y" style={{ "--dl": `${i * 30}ms` }} x={i * 8 + 1} y={32 - Math.max(v ? 3 : 1, (v / max) * 32)} width="6" height={Math.max(v ? 3 : 1, (v / max) * 32)} rx="1.5" fill={v ? "#e4b952" : "#ffffff22"} />
      ))}
    </svg>
  );
}

function Stat({ label, value, note }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-display text-2xl font-extrabold leading-tight text-white tnum">{value}{note && <span className="ml-1 text-sm font-semibold text-muted">{note}</span>}</dd>
    </div>
  );
}

function ClubCard({ club: c, delay }) {
  return (
    <Reveal as="li" delay={delay} className="rounded-xl border border-line bg-card p-5 transition-colors hover:border-gold-400/40">
      <div className="flex items-center gap-3">
        <TeamCrest name={c.name} size={40} logo={c.logo || undefined} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-bold text-white">{c.name}</h3>
          <p className="text-sm text-muted">{c.matchesCount} match{c.matchesCount > 1 ? "s" : ""}, {c.upcomingMatches} à venir{!c.isActive && ", compte désactivé"}</p>
        </div>
      </div>
      <p className="mt-4 whitespace-nowrap font-display text-4xl font-extrabold leading-none text-gold-300 tnum">{fmtMAD(c.revenueMAD)}</p>
      <dl className="mt-4 grid grid-cols-3 gap-3">
        <Stat label="Billets" value={fmtInt(c.sold)} />
        <Stat label="Commandes" value={fmtInt(c.confirmedOrders)} note={c.ordersCount > c.confirmedOrders ? `/ ${fmtInt(c.ordersCount)}` : null} />
        <Stat label="Remplissage" value={`${c.fillRate} %`} />
      </dl>
      <Meter value={c.fillRate / 100} className="mt-3" label={`Remplissage ${c.name}`} />
      <p className="mb-1 mt-4 text-sm text-muted">Billets vendus sur 14 jours</p>
      <Trend values={c.trend} />
    </Reveal>
  );
}

const STATUS_COLORS = { CONFIRMED: "#3dbb85", PENDING: "#e4b952", CANCELLED: "#6f8296", EXPIRED: "#3d4f63", FAILED: "#f06a6a" };
const STATUS_LABELS = { CONFIRMED: "Confirmées", PENDING: "En attente", CANCELLED: "Annulées", EXPIRED: "Expirées", FAILED: "Échec" };

function Kpi({ label, value, note, i = 0 }) {
  return (
    <Reveal delay={i} className="px-5 py-5">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 whitespace-nowrap font-display text-5xl font-extrabold leading-none text-white tnum">{value}</dd>
      {note && <p className="mt-1.5 text-sm text-muted">{note}</p>}
    </Reveal>
  );
}

export default function Dashboard() {
  const { base, isClub } = useSpace();
  const { user } = useAuth();
  const { data: s, loading, error, reload } = useFetch(`${base}/stats`);
  const [metric, setMetric] = useState("tickets");

  useEffect(() => {
    document.title = isClub ? "Tableau de bord, espace club BotolaPass" : "Tableau de bord, administration BotolaPass";
  }, [isClub]);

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
      <PageHeader title={isClub ? user?.club?.name || "Tableau de bord" : "Tableau de bord"} subtitle={isClub ? "Tes ventes des 14 derniers jours et tes matchs à surveiller." : "Ventes de toute la plateforme sur 14 jours et matchs à surveiller."} />

      <dl className="grid divide-y divide-line overflow-hidden rounded-xl border border-line bg-card sm:grid-cols-2 sm:divide-y-0 sm:[&>*]:border-b sm:[&>*]:border-line lg:grid-cols-5 lg:divide-x lg:[&>*]:border-b-0">
        <Kpi i={0} label="Revenus" value={<><CountUp value={s.revenueMAD} className="gold-text" /> <span className="text-2xl text-muted">MAD</span></>} note="Commandes confirmées" />
        <Kpi i={1} label="Billets vendus" value={<CountUp value={s.ticketsSold} />} />
        <Kpi i={2} label="Commandes" value={<CountUp value={s.ordersTotal} />} note={`${fmtInt(s.ordersByStatus.CONFIRMED)} confirmées`} />
        <Kpi i={3} label="Matchs à venir" value={<CountUp value={s.upcomingMatches} />} note={isClub ? `${fmtInt(s.usersCount)} clients` : `${fmtInt(s.byClub?.length || 0)} clubs`} />
        <Kpi i={4} label="Remplissage" value={<><CountUp value={s.fillRate} /> %</>} note="Sur les matchs à venir" />
      </dl>

      {s.byClub && (
        <section className="mt-8" aria-labelledby="club-title">
          <Reveal>
            <h2 id="club-title" className="font-display text-4xl font-extrabold leading-none text-white">Statistiques par club</h2>
            <p className="mt-1 text-muted">Les ventes de chaque club, du plus gros chiffre d'affaires au plus petit.</p>
          </Reveal>
          {s.byClub.length === 0 ? (
            <EmptyState icon="shield" title="Aucun club">Crée le premier club dans « Clubs » : ses ventes apparaîtront ici.</EmptyState>
          ) : (
            <ul className="mt-5 grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
              {s.byClub.map((c, i) => <ClubCard key={c._id} club={c} delay={i % 3 + 1} />)}
            </ul>
          )}
        </section>
      )}

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Reveal as="section" delay={1} className="rounded-xl border border-line bg-card p-5" aria-labelledby="sales-title">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="sales-title" className="font-display text-3xl font-extrabold leading-none text-white">Ventes par jour</h2>
            <Segmented label="Indicateur" value={metric} onChange={setMetric} options={[{ value: "tickets", label: "Billets" }, { value: "revenue", label: "Revenus" }]} />
          </div>
          {noSales ? <EmptyState icon="trend" title="Aucune vente sur la période">Les ventes confirmées apparaîtront ici jour après jour.</EmptyState> : <BarChart data={s.salesByDay} metric={metric} />}
        </Reveal>

        <Reveal as="section" delay={2} className="rounded-xl border border-line bg-card p-5" aria-labelledby="top-title">
          <h2 id="top-title" className="font-display text-3xl font-extrabold leading-none text-white">Matchs à remplir</h2>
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
        </Reveal>
      </div>

      <Reveal as="section" className="mt-6 rounded-xl border border-line bg-card p-5" aria-labelledby="status-title">
        <h2 id="status-title" className="font-display text-3xl font-extrabold leading-none text-white">Commandes par statut</h2>
        <div className="mt-4 flex h-4 overflow-hidden rounded-lg" role="img" aria-label={Object.keys(STATUS_LABELS).map((k) => `${STATUS_LABELS[k]} : ${s.ordersByStatus[k]}`).join(", ")}>
          {Object.keys(STATUS_LABELS).map((k, i) => s.ordersByStatus[k] > 0 && <div key={k} className="grow-x" style={{ width: `${(s.ordersByStatus[k] / totalOrders) * 100}%`, background: STATUS_COLORS[k], "--dl": `${0.2 + i * 0.12}s` }} />)}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {Object.keys(STATUS_LABELS).map((k) => (
            <li key={k} className="flex items-center gap-2"><span className="size-3 rounded-[2px]" style={{ background: STATUS_COLORS[k] }} aria-hidden="true" />{STATUS_LABELS[k]} <span className="font-semibold tnum">{fmtInt(s.ordersByStatus[k])}</span></li>
          ))}
        </ul>
      </Reveal>

      <section className="mt-8" aria-labelledby="recent-title">
        <h2 id="recent-title" className="mb-3 font-display text-3xl font-extrabold leading-none text-white">Dernières commandes</h2>
        {s.recentOrders.length === 0 ? <EmptyState icon="receipt" title="Aucune commande">Les commandes apparaîtront ici dès la première vente.</EmptyState> : <OrdersTable orders={s.recentOrders} showClient={isClub} />}
      </section>
    </>
  );
}
