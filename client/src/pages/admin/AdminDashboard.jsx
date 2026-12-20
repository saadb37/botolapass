import { useEffect, useState } from "react";
import { Banknote, Ticket, CalendarClock, Users } from "lucide-react";
import { getAdminStats } from "../../api/admin";
import Loader from "../../components/ui/Loader";
import Card from "../../components/ui/Card";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import AdminError from "../../components/admin/AdminError";
import AdminStatusBadge from "../../components/admin/AdminStatusBadge";
import { formatPriceDH } from "../../utils/format";

function KpiCard({ icon: Icon, label, value, hint }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</p>
        <span className="h-9 w-9 rounded-lg bg-gold-500/10 border border-gold-500/20 flex items-center justify-center text-gold-400">
          <Icon size={18} />
        </span>
      </div>
      <p className="text-2xl font-display font-bold text-white mt-3">{value}</p>
      {hint && <p className="text-xs text-muted mt-1">{hint}</p>}
    </Card>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getAdminStats()
      .then(setStats)
      .catch((e) => setError(e.response?.data?.message || "Erreur de chargement des statistiques"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Chargement du tableau de bord..." />;
  if (error) return <AdminError message={error} />;
  if (!stats) return null;

  const { kpis, ordersByStatus = {}, fillRatePerMatch = [], revenueByDay = [] } = stats;
  const maxDayRev = Math.max(1, ...revenueByDay.map((d) => d.revenueMAD));

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Tableau de bord"
        subtitle="Vue d'ensemble des ventes, du remplissage et de l'activité BotolaPass."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={Banknote}
          label="Revenu total"
          value={formatPriceDH(kpis.totalRevenueMAD)}
          hint={`${kpis.confirmedOrders} commandes confirmées`}
        />
        <KpiCard
          icon={Ticket}
          label="Tickets vendus"
          value={kpis.ticketsSold}
          hint={`Taux moyen : ${kpis.avgFillRatePct}%`}
        />
        <KpiCard
          icon={CalendarClock}
          label="Matchs à venir"
          value={kpis.upcomingMatches}
          hint={`${fillRatePerMatch.length} matchs actifs au total`}
        />
        <KpiCard
          icon={Users}
          label="Supporters actifs"
          value={kpis.activeUsers}
          hint={`sur ${kpis.totalUsers} inscrits`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily revenue */}
        <Card className="lg:col-span-2 p-5">
          <h2 className="font-display font-bold italic text-lg text-white mb-4">Revenu par jour</h2>
          {revenueByDay.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-sm text-muted">
              Aucune vente confirmée pour le moment.
            </div>
          ) : (
            <div className="h-56 flex items-end gap-2 pt-6 pb-2 overflow-x-auto">
              {revenueByDay.map((d) => {
                const heightPct = Math.max(6, Math.round((d.revenueMAD / maxDayRev) * 100));
                return (
                  <div key={d.date} className="flex-1 min-w-[44px] flex flex-col items-center gap-1 group">
                    <span className="text-[11px] font-medium text-gold-400">{d.revenueMAD}</span>
                    <div className="w-full max-w-[36px] h-36 bg-night-900 rounded-t flex items-end overflow-hidden border border-night-700">
                      <div
                        className="w-full bg-gold-gradient group-hover:brightness-110 transition-all rounded-t"
                        style={{ height: `${heightPct}%` }}
                        title={`${d.date} : ${d.revenueMAD} MAD (${d.tickets} tickets)`}
                      />
                    </div>
                    <span className="text-[10px] text-muted">{d.date.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Orders by status */}
        <Card className="p-5">
          <h2 className="font-display font-bold italic text-lg text-white mb-4">Commandes par statut</h2>
          <div className="space-y-3">
            {["CONFIRMED", "PENDING", "EXPIRED", "FAILED", "CANCELLED"].map((status) => {
              const item = ordersByStatus[status] || { count: 0, totalMAD: 0 };
              return (
                <div key={status} className="flex items-center justify-between text-sm gap-3">
                  <AdminStatusBadge kind="order" status={status} />
                  <div className="text-right">
                    <span className="font-semibold text-white">{item.count}</span>
                    <span className="text-muted text-xs ml-2">({formatPriceDH(item.totalMAD)})</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Fill rate */}
      <Card className="p-5">
        <h2 className="font-display font-bold italic text-lg text-white mb-4">Taux de remplissage par match</h2>
        {fillRatePerMatch.length === 0 ? (
          <p className="text-sm text-muted">Aucun match enregistré.</p>
        ) : (
          <div className="space-y-4">
            {fillRatePerMatch.map((m) => (
              <div key={m.matchId} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div>
                    <span className="font-medium text-white">{m.label}</span>
                    <span className="text-muted text-xs ml-2">{m.stadium}</span>
                  </div>
                  <div className="text-xs text-muted">
                    <span className="font-semibold text-white">{m.ticketsSold}</span> / {m.totalCapacity} places ·{" "}
                    <span className="font-semibold text-gold-400">{m.fillRatePct}%</span> · {formatPriceDH(m.revenueMAD)}
                  </div>
                </div>
                <div className="w-full h-2.5 bg-night-900 rounded-full overflow-hidden border border-night-700">
                  <div className="h-full bg-gold-gradient rounded-full transition-all" style={{ width: `${m.fillRatePct}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
