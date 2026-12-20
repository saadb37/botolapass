import { useEffect, useState } from "react";
import { getAdminOrders, getAdminOrderDetail, getAdminMatches } from "../../api/admin";
import Loader from "../../components/Loader";

const STATUS_CLS = {
  CONFIRMED: "bg-green-100 text-green-800",
  PENDING: "bg-amber-100 text-amber-800",
  EXPIRED: "bg-gray-200 text-gray-700",
  FAILED: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-700",
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [matches, setMatches] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ status: "", match: "", search: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [drawerOrder, setDrawerOrder] = useState(null);
  const [drawerLoading, setDrawerLoading] = useState(false);

  const load = async (targetPage = page) => {
    setLoading(true);
    setError("");
    try {
      const params = { page: targetPage, limit: 15 };
      if (filters.status) params.status = filters.status;
      if (filters.match) params.match = filters.match;
      if (filters.search) params.search = filters.search;

      const res = await getAdminOrders(params);
      setOrders(res.data);
      setTotal(res.total);
    } catch (e) {
      setError(e.response?.data?.message || "Erreur de chargement des commandes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAdminMatches({ includeArchived: "true" }).then(setMatches).catch(() => {});
  }, []);

  useEffect(() => {
    load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filters.status, filters.match]);

  const openDetail = async (orderId) => {
    setDrawerLoading(true);
    setDrawerOrder({ _id: orderId });
    try {
      const detail = await getAdminOrderDetail(orderId);
      setDrawerOrder(detail);
    } catch {
      setDrawerOrder(null);
    } finally {
      setDrawerLoading(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / 15));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Commandes</h1>
        <p className="text-sm text-gray-600 mt-1">Suivi des réservations, paiements CTM et tickets générés.</p>
      </div>

      {/* Filters */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          load(1);
        }}
        className="bg-white border rounded-xl p-4 flex flex-wrap items-center gap-3"
      >
        <input
          className="border rounded-lg px-3 py-2 text-sm flex-1 min-w-[200px]"
          placeholder="Supporter (nom, email, CIN, tél)..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
        <select
          className="border rounded-lg px-3 py-2 text-sm"
          value={filters.status}
          onChange={(e) => {
            setPage(1);
            setFilters({ ...filters, status: e.target.value });
          }}
        >
          <option value="">Tous les statuts</option>
          <option value="CONFIRMED">CONFIRMED</option>
          <option value="PENDING">PENDING</option>
          <option value="EXPIRED">EXPIRED</option>
          <option value="FAILED">FAILED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
        <select
          className="border rounded-lg px-3 py-2 text-sm max-w-xs"
          value={filters.match}
          onChange={(e) => {
            setPage(1);
            setFilters({ ...filters, match: e.target.value });
          }}
        >
          <option value="">Tous les matchs</option>
          {matches.map((m) => (
            <option key={m._id} value={m._id}>
              {m.homeTeam} vs {m.awayTeam}
            </option>
          ))}
        </select>
        <button className="px-4 py-2 bg-gray-900 text-white text-sm rounded-lg hover:bg-gray-800">Rechercher</button>
      </form>

      {loading && <Loader />}
      {error && <div className="p-4 bg-red-50 text-red-700 rounded border border-red-200">{error}</div>}

      {!loading && !error && (
        <div className="bg-white border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-gray-500 border-b bg-gray-50">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Supporter</th>
                  <th className="px-5 py-3">Match</th>
                  <th className="px-5 py-3">Zone</th>
                  <th className="px-5 py-3">Qté</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Statut</th>
                  <th className="px-5 py-3 text-right">Détail</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-8 text-center text-gray-500">
                      Aucune commande trouvée.
                    </td>
                  </tr>
                ) : (
                  orders.map((o) => (
                    <tr key={o._id} className="hover:bg-gray-50">
                      <td className="px-5 py-3 text-gray-600 whitespace-nowrap">
                        {new Date(o.createdAt).toLocaleString("fr-MA")}
                      </td>
                      <td className="px-5 py-3">
                        <div className="font-medium text-gray-900">{o.user?.name || "-"}</div>
                        <div className="text-xs text-gray-500">{o.user?.email}</div>
                      </td>
                      <td className="px-5 py-3 text-gray-800">
                        {o.match ? `${o.match.homeTeam} vs ${o.match.awayTeam}` : "-"}
                      </td>
                      <td className="px-5 py-3 text-gray-600">{o.zone?.name || "-"}</td>
                      <td className="px-5 py-3 font-medium">{o.quantity}</td>
                      <td className="px-5 py-3 font-semibold text-green-700">{o.totalMAD} MAD</td>
                      <td className="px-5 py-3">
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${STATUS_CLS[o.status] || "bg-gray-100"}`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => openDetail(o._id)}
                          className="text-xs font-medium text-green-700 hover:underline"
                        >
                          Voir
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-5 py-3 border-t flex items-center justify-between text-sm text-gray-600">
            <span>
              Total : {total} commande{total > 1 ? "s" : ""}
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1 border rounded disabled:opacity-40"
              >
                Précédent
              </button>
              <span>
                Page {page} / {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 border rounded disabled:opacity-40"
              >
                Suivant
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Drawer */}
      {drawerOrder && (
        <div className="fixed inset-0 z-50 bg-black/40 flex justify-end">
          <div className="bg-white w-full max-w-md h-full overflow-y-auto p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-semibold text-gray-900">Détail commande</h3>
              <button
                onClick={() => setDrawerOrder(null)}
                className="px-2.5 py-1 text-sm border rounded-md hover:bg-gray-50"
              >
                Fermer
              </button>
            </div>

            {drawerLoading || !drawerOrder.status ? (
              <Loader />
            ) : (
              <div className="space-y-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">ID</span>
                  <span className="font-mono text-xs text-gray-700">{drawerOrder._id}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Statut</span>
                  <span className={`px-2 py-0.5 rounded text-xs font-semibold ${STATUS_CLS[drawerOrder.status]}`}>
                    {drawerOrder.status}
                  </span>
                </div>

                <div className="border-t pt-3 space-y-1">
                  <p className="font-semibold text-gray-900">Supporter</p>
                  <p>{drawerOrder.user?.name}</p>
                  <p className="text-gray-600">{drawerOrder.user?.email} · {drawerOrder.user?.phone}</p>
                  <p className="text-gray-600">CIN : {drawerOrder.user?.cin}</p>
                </div>

                <div className="border-t pt-3 space-y-1">
                  <p className="font-semibold text-gray-900">Match & Zone</p>
                  <p>{drawerOrder.match?.homeTeam} vs {drawerOrder.match?.awayTeam}</p>
                  <p className="text-gray-600">{drawerOrder.match?.stadium?.name}</p>
                  <p className="text-gray-600">
                    Zone {drawerOrder.zone?.name} (Porte {drawerOrder.zone?.gate || "-"}) · {drawerOrder.quantity} ×{" "}
                    {drawerOrder.unitPriceMAD} MAD ={" "}
                    <span className="font-bold text-green-700">{drawerOrder.totalMAD} MAD</span>
                  </p>
                </div>

                <div className="border-t pt-3 space-y-1">
                  <p className="font-semibold text-gray-900">Paiement CTM</p>
                  {drawerOrder.payment ? (
                    <>
                      <p>Référence : <span className="font-mono">{drawerOrder.payment.reference}</span></p>
                      <p>Code agence : <span className="font-mono">{drawerOrder.payment.agencyCode}</span></p>
                      <p>Statut : {drawerOrder.payment.status}</p>
                      {drawerOrder.payment.paidAt && (
                        <p className="text-gray-600">
                          Payé le : {new Date(drawerOrder.payment.paidAt).toLocaleString("fr-MA")}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-gray-500">Aucun paiement enregistré.</p>
                  )}
                </div>

                <div className="border-t pt-3 space-y-2">
                  <p className="font-semibold text-gray-900">
                    Tickets ({drawerOrder.tickets?.length || 0})
                  </p>
                  {drawerOrder.tickets?.length ? (
                    <div className="space-y-1.5">
                      {drawerOrder.tickets.map((t) => (
                        <div key={t._id} className="p-2.5 bg-gray-50 rounded border flex items-center justify-between">
                          <span>Siège {t.seat} · Porte {t.gate || "-"}</span>
                          <span className="text-xs font-semibold text-green-700">{t.status}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">Aucun ticket généré.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
