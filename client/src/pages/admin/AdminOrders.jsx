import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { getAdminOrders, getAdminOrderDetail, getAdminMatches } from "../../api/admin";
import Loader from "../../components/ui/Loader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import AdminError from "../../components/admin/AdminError";
import AdminStatusBadge from "../../components/admin/AdminStatusBadge";
import { formatDateFr, formatPriceDH } from "../../utils/format";

const ORDER_STATUS = ["CONFIRMED", "PENDING", "EXPIRED", "FAILED", "CANCELLED"];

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
      <AdminPageHeader
        title="Commandes"
        subtitle="Suivi des réservations, paiements CTM et tickets générés."
      />

      <Card className="p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            load(1);
          }}
          className="flex flex-wrap items-end gap-3"
        >
          <div className="flex-1 min-w-[200px]">
            <Input
              label="Supporter"
              placeholder="Nom, email, CIN, téléphone..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
          <div className="min-w-[160px]">
            <Select
              label="Statut"
              value={filters.status}
              onChange={(e) => {
                setPage(1);
                setFilters({ ...filters, status: e.target.value });
              }}
            >
              <option value="">Tous les statuts</option>
              {ORDER_STATUS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
          </div>
          <div className="min-w-[180px] max-w-xs">
            <Select
              label="Match"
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
            </Select>
          </div>
          <Button type="submit" variant="secondary" className="mb-0.5">
            <Search size={15} /> Rechercher
          </Button>
        </form>
      </Card>

      {loading && <Loader text="Chargement des commandes..." />}
      <AdminError message={error} onRetry={() => load(page)} />

      {!loading && !error && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase tracking-wider text-muted border-b border-night-700 bg-night-900/60">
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
              <tbody className="divide-y divide-night-700">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-10 text-center text-muted">
                      Aucune commande trouvée.
                    </td>
                  </tr>
                ) : (
                  orders.map((o) => (
                    <tr key={o._id} className="hover:bg-night-900/50 transition-colors">
                      <td className="px-5 py-3 text-muted whitespace-nowrap">{formatDateFr(o.createdAt)}</td>
                      <td className="px-5 py-3">
                        <div className="font-medium text-white">{o.user?.name || "—"}</div>
                        <div className="text-xs text-muted">{o.user?.email}</div>
                      </td>
                      <td className="px-5 py-3 text-white">
                        {o.match ? `${o.match.homeTeam} vs ${o.match.awayTeam}` : "—"}
                      </td>
                      <td className="px-5 py-3 text-muted">{o.zone?.name || "—"}</td>
                      <td className="px-5 py-3 font-medium text-white">{o.quantity}</td>
                      <td className="px-5 py-3 font-semibold text-gold-400">{formatPriceDH(o.totalMAD)}</td>
                      <td className="px-5 py-3">
                        <AdminStatusBadge kind="order" status={o.status} />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => openDetail(o._id)}
                          className="text-xs font-medium px-2.5 py-1.5 rounded-lg text-gold-400 hover:bg-gold-500/10 transition-colors"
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

          <div className="px-5 py-3 border-t border-night-700 flex items-center justify-between text-sm text-muted">
            <span>
              Total : {total} commande{total > 1 ? "s" : ""}
            </span>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Précédent
              </Button>
              <span className="text-xs">Page {page} / {totalPages}</span>
              <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Suivant
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Detail drawer */}
      {drawerOrder && (
        <div className="fixed inset-0 z-[100] flex justify-end" role="dialog" aria-modal="true" aria-label="Détail de la commande">
          <div className="absolute inset-0 bg-night-950/70 backdrop-blur-sm" onClick={() => setDrawerOrder(null)} />
          <div className="relative bg-night-900 border-l border-night-700 w-full max-w-md h-full overflow-y-auto p-6 space-y-5 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between border-b border-night-700 pb-3">
              <h3 className="font-display font-bold italic text-lg text-white">Détail commande</h3>
              <button
                onClick={() => setDrawerOrder(null)}
                className="px-2.5 py-1 text-sm border border-night-700 rounded-md text-muted hover:text-white hover:bg-white/5"
              >
                Fermer
              </button>
            </div>

            {drawerLoading || !drawerOrder.status ? (
              <Loader />
            ) : (
              <div className="space-y-4 text-sm text-muted">
                <div className="flex items-center justify-between gap-3">
                  <span>ID</span>
                  <span className="font-mono text-xs text-white break-all text-right">{drawerOrder._id}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Statut</span>
                  <AdminStatusBadge kind="order" status={drawerOrder.status} />
                </div>

                <div className="border-t border-night-700 pt-3 space-y-1">
                  <p className="font-semibold text-white">Supporter</p>
                  <p>{drawerOrder.user?.name}</p>
                  <p className="text-xs">{drawerOrder.user?.email} · {drawerOrder.user?.phone}</p>
                  <p className="text-xs">CIN : {drawerOrder.user?.cin}</p>
                </div>

                <div className="border-t border-night-700 pt-3 space-y-1">
                  <p className="font-semibold text-white">Match & Zone</p>
                  <p>{drawerOrder.match?.homeTeam} vs {drawerOrder.match?.awayTeam}</p>
                  <p className="text-xs">{drawerOrder.match?.stadium?.name}</p>
                  <p className="text-xs">
                    Zone {drawerOrder.zone?.name} (Porte {drawerOrder.zone?.gate || "—"}) · {drawerOrder.quantity} ×{" "}
                    {formatPriceDH(drawerOrder.unitPriceMAD)} ={" "}
                    <span className="font-bold text-gold-400">{formatPriceDH(drawerOrder.totalMAD)}</span>
                  </p>
                </div>

                <div className="border-t border-night-700 pt-3 space-y-1">
                  <p className="font-semibold text-white">Paiement CTM</p>
                  {drawerOrder.payment ? (
                    <>
                      <p>Référence : <span className="font-mono text-white">{drawerOrder.payment.reference}</span></p>
                      <p>Code agence : <span className="font-mono text-white">{drawerOrder.payment.agencyCode}</span></p>
                      <p>Statut : {drawerOrder.payment.status}</p>
                      {drawerOrder.payment.paidAt && <p>Payé le : {formatDateFr(drawerOrder.payment.paidAt)}</p>}
                    </>
                  ) : (
                    <p className="text-muted/70">Aucun paiement enregistré.</p>
                  )}
                </div>

                <div className="border-t border-night-700 pt-3 space-y-2">
                  <p className="font-semibold text-white">Tickets ({drawerOrder.tickets?.length || 0})</p>
                  {drawerOrder.tickets?.length ? (
                    <div className="space-y-1.5">
                      {drawerOrder.tickets.map((t) => (
                        <div key={t._id} className="p-2.5 bg-night-800 rounded-lg border border-night-700 flex items-center justify-between gap-3">
                          <span>Siège {t.seat} · Porte {t.gate || "—"}</span>
                          <AdminStatusBadge kind="ticket" status={t.status} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted/70">Aucun ticket généré.</p>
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
