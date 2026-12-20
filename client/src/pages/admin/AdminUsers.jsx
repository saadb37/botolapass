import { useEffect, useState } from "react";
import { Search, ShieldCheck, ShieldOff } from "lucide-react";
import { getAdminUsers, toggleAdminUser } from "../../api/admin";
import { useAuth } from "../../context/AuthContext";
import Loader from "../../components/ui/Loader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Badge from "../../components/ui/Badge";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import AdminError from "../../components/admin/AdminError";

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = async (targetPage = page) => {
    setLoading(true);
    setError("");
    try {
      const params = { page: targetPage, limit: 20 };
      if (search) params.search = search;
      const res = await getAdminUsers(params);
      setUsers(res.data);
      setTotal(res.total);
    } catch (e) {
      setError(e.response?.data?.message || "Erreur de chargement des utilisateurs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const handleToggle = async (u) => {
    const nextState = u.isActive === false;
    setBusyId(u._id);
    try {
      const updated = await toggleAdminUser(u._id, nextState);
      setUsers((prev) => prev.map((item) => (item._id === u._id ? updated : item)));
    } catch (e) {
      alert(e.response?.data?.message || "Impossible de modifier ce compte");
    } finally {
      setBusyId(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / 20));

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Utilisateurs"
        subtitle="Gérer les comptes supporters et activer / désactiver l'accès."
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
          <div className="flex-1 min-w-[220px]">
            <Input
              label="Recherche"
              placeholder="Nom, email, téléphone ou CIN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button type="submit" variant="secondary" className="mb-0.5">
            <Search size={15} /> Rechercher
          </Button>
        </form>
      </Card>

      {loading && <Loader text="Chargement des utilisateurs..." />}
      <AdminError message={error} onRetry={() => load(page)} />

      {!loading && !error && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase tracking-wider text-muted border-b border-night-700 bg-night-900/60">
                <tr>
                  <th className="px-5 py-3">Nom</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Téléphone</th>
                  <th className="px-5 py-3">CIN</th>
                  <th className="px-5 py-3">Rôle</th>
                  <th className="px-5 py-3">Statut</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-night-700">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-muted">
                      Aucun utilisateur trouvé.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => {
                    const active = u.isActive !== false;
                    const isSelf = String(u._id) === String(currentUser?.id || currentUser?._id);
                    return (
                      <tr key={u._id} className="hover:bg-night-900/50 transition-colors">
                        <td className="px-5 py-3 font-medium text-white">
                          {u.name}
                          {isSelf && <span className="ml-2 text-[10px] text-gold-400">(vous)</span>}
                        </td>
                        <td className="px-5 py-3 text-muted">{u.email}</td>
                        <td className="px-5 py-3 text-muted">{u.phone}</td>
                        <td className="px-5 py-3 font-mono text-xs text-muted">{u.cin}</td>
                        <td className="px-5 py-3">
                          <Badge variant={u.role === "ADMIN" ? "gold" : "muted"}>{u.role}</Badge>
                        </td>
                        <td className="px-5 py-3">
                          <Badge variant={active ? "green" : "danger"}>{active ? "Actif" : "Désactivé"}</Badge>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            disabled={isSelf || busyId === u._id}
                            onClick={() => handleToggle(u)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors disabled:opacity-40 ${
                              active
                                ? "border-danger/30 text-danger hover:bg-danger/10"
                                : "border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
                            }`}
                          >
                            {active ? <ShieldOff size={13} /> : <ShieldCheck size={13} />}
                            {busyId === u._id ? "..." : active ? "Désactiver" : "Activer"}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3 border-t border-night-700 flex items-center justify-between text-sm text-muted">
            <span>Total : {total} utilisateur{total > 1 ? "s" : ""}</span>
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
    </div>
  );
}
