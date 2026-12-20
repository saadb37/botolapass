import { useEffect, useState } from "react";
import { getAdminStats } from "../../api/admin";
import Loader from "../../components/Loader";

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

  if (loading) return <Loader />;
  if (error) return <div className="p-4 bg-red-50 text-red-700 rounded border border-red-200">{error}</div>;
  if (!stats) return null;

  const { kpis, ordersByStatus, fillRatePerMatch, revenueByDay } = stats;
  const maxDayRev = Math.max(1, ...revenueByDay.map((d) => d.revenueMAD));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
        <p className="text-sm text-gray-600 mt-1">Vue d'ensemble des ventes, remplissage et activité BotolaPass.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border rounded-xl p-5">
          <p className="text-xs font-medium uppercase text-gray-500">Revenu total</p>
          <p className="text-2xl font-bold text-green-700 mt-2">{kpis.totalRevenueMAD.toLocaleString("fr-MA")} MAD</p>
          <p className="text-xs text-gray-500 mt-1">{kpis.confirmedOrders} commandes confirmées</p>
        </div>

        <div className="bg-white border rounded-xl p-5">
          <p className="text-xs font-medium uppercase text-gray-500">Tickets vendus</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{kpis.ticketsSold}</p>
          <p className="text-xs text-gray-500 mt-1">Taux moyen : {kpis.avgFillRatePct}%</p>
        </div>

        <div className="bg-white border rounded-xl p-5">
          <p className="text-xs font-medium uppercase text-gray-500">Matchs à venir</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{kpis.upcomingMatches}</p>
          <p className="text-xs text-gray-500 mt-1">{fillRatePerMatch.length} matchs actifs au total</p>
        </div>

        <div className="bg-white border rounded-xl p-5">
          <p className="text-xs font-medium uppercase text-gray-500">Supporters actifs</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{kpis.activeUsers}</p>
          <p className="text-xs text-gray-500 mt-1">sur {kpis.totalUsers} inscrits</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Revenue Bar Chart */}
        <div className="lg:col-span-2 bg-white border rounded-xl p-5">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Revenu par jour (MAD)</h2>
          {revenueByDay.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-sm text-gray-500">
              Aucune vente confirmée pour le moment.
            </div>
          ) : (
            <div className="h-56 flex items-end gap-2 pt-6 pb-2 overflow-x-auto">
              {revenueByDay.map((d) => {
                const heightPct = Math.max(6, Math.round((d.revenueMAD / maxDayRev) * 100));
                return (
                  <div key={d.date} className="flex-1 min-w-[44px] flex flex-col items-center gap-1 group">
                    <span className="text-[11px] font-medium text-gray-700">{d.revenueMAD}</span>
                    <div className="w-full max-w-[36px] h-36 bg-gray-100 rounded-t flex items-end overflow-hidden">
                      <div
                        className="w-full bg-green-600 group-hover:bg-green-700 transition-all rounded-t"
                        style={{ height: `${heightPct}%` }}
                        title={`${d.date}: ${d.revenueMAD} MAD (${d.tickets} tickets)`}
                      />
                    </div>
                    <span className="text-[10px] text-gray-500">{d.date.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Orders by Status */}
        <div className="bg-white border rounded-xl p-5">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Commandes par statut</h2>
          <div className="space-y-3">
            {["CONFIRMED", "PENDING", "EXPIRED", "FAILED", "CANCELLED"].map((status) => {
              const item = ordersByStatus[status] || { count: 0, totalMAD: 0 };
              const badgeCls =
                status === "CONFIRMED"
                  ? "bg-green-100 text-green-800"
                  : status === "PENDING"
                  ? "bg-amber-100 text-amber-800"
                  : "bg-gray-100 text-gray-700";
              return (
                <div key={status} className="flex items-center justify-between text-sm">
                  <span className={`px-2 py-0.5 rounded text-xs font-semibold ${badgeCls}`}>{status}</span>
                  <div className="text-right">
                    <span className="font-semibold text-gray-900">{item.count}</span>
                    <span className="text-gray-400 text-xs ml-2">({item.totalMAD} MAD)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Fill Rate Per Match */}
      <div className="bg-white border rounded-xl p-5">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Taux de remplissage par match</h2>
        {fillRatePerMatch.length === 0 ? (
          <p className="text-sm text-gray-500">Aucun match enregistré.</p>
        ) : (
          <div className="space-y-4">
            {fillRatePerMatch.map((m) => (
              <div key={m.matchId} className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div>
                    <span className="font-medium text-gray-900">{m.label}</span>
                    <span className="text-gray-500 text-xs ml-2">{m.stadium}</span>
                  </div>
                  <div className="text-xs text-gray-600">
                    <span className="font-semibold text-gray-900">{m.ticketsSold}</span> / {m.totalCapacity} places ·{" "}
                    <span className="font-semibold text-green-700">{m.fillRatePct}%</span> · {m.revenueMAD} MAD
                  </div>
                </div>
                <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-600 rounded-full transition-all"
                    style={{ width: `${m.fillRatePct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
