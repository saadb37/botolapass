import { useEffect, useState } from "react";
import { getAdminUsers, toggleAdminUser } from "../../api/admin";
import { useAuth } from "../../context/AuthContext";
import Loader from "../../components/Loader";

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
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Utilisateurs</h1>
        <p className="text-sm text-gray-600 mt-1">Gérer les comptes supporters et activer / désactiver l'accès.</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          load(1);
        }}
        className="bg-white border rounded-xl p-4 flex flex-wrap gap-3"
      >
        <input
          className="border rounded-lg px-3 py-2 text-sm flex-1 min-w-[220px]"
          placeholder="Rechercher par nom, email, téléphone ou CIN..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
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
                  <th className="px-5 py-3">Nom</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Téléphone</th>
                  <th className="px-5 py-3">CIN</th>
                  <th className="px-5 py-3">Rôle</th>
                  <th className="px-5 py-3">Statut</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-8 text-center text-gray-500">
                      Aucun utilisateur trouvé.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => {
                    const active = u.isActive !== false;
                    const isSelf = String(u._id) === String(currentUser?.id || currentUser?._id);
                    return (
                      <tr key={u._id} className="hover:bg-gray-50">
                        <td className="px-5 py-3 font-medium text-gray-900">{u.name}</td>
                        <td className="px-5 py-3 text-gray-600">{u.email}</td>
                        <td className="px-5 py-3 text-gray-600">{u.phone}</td>
                        <td className="px-5 py-3 font-mono text-xs text-gray-700">{u.cin}</td>
                        <td className="px-5 py-3">
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-semibold ${
                              u.role === "ADMIN" ? "bg-purple-100 text-purple-800" : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-semibold ${
                              active ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"
                            }`}
                          >
                            {active ? "Actif" : "Désactivé"}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            disabled={isSelf || busyId === u._id}
                            onClick={() => handleToggle(u)}
                            className={`px-3 py-1 rounded text-xs font-medium border disabled:opacity-40 ${
                              active
                                ? "border-red-200 text-red-700 hover:bg-red-50"
                                : "border-green-200 text-green-700 hover:bg-green-50"
                            }`}
                          >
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

          <div className="px-5 py-3 border-t flex items-center justify-between text-sm text-gray-600">
            <span>Total : {total} utilisateur{total > 1 ? "s" : ""}</span>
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
    </div>
  );
}
