import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { Button, EmptyState, ErrorNote, Skeleton, StatusBadge } from "../../components/ui";
import { errMsg } from "../../lib/api";
import { fmtDateTime, fmtMAD, initials } from "../../lib/format";

function Info({ label, value }) {
  return (
    <div className="border-b border-line py-3 last:border-0">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-semibold text-ink">{value || "-"}</dd>
    </div>
  );
}

export default function Account() {
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Mon compte, BotolaPass";
    api
      .get("/orders/my")
      .then((res) => setOrders(res.data.data))
      .catch((e) => setError(errMsg(e, "Impossible de charger tes commandes.")))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <section className="on-dark zellige bg-atlas-800 text-white">
        <div className="mx-auto flex max-w-5xl items-center gap-5 px-4 pb-8 pt-12 sm:px-6">
          <span className="grid size-20 shrink-0 place-items-center rounded-full bg-flood-400 font-display text-5xl font-black text-atlas-950">{initials(user.name)}</span>
          <div className="min-w-0">
            <h1 className="truncate font-display text-5xl font-black uppercase leading-none sm:text-6xl">{user.name}</h1>
            <p className="mt-1 truncate text-white/80">{user.role === "ADMIN" ? "Administrateur" : "Supporter"}</p>
          </div>
        </div>
        <div className="scarf" aria-hidden="true" />
      </section>

      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-10 sm:px-6 md:grid-cols-[320px_1fr]">
        <section aria-labelledby="profile-title">
          <h2 id="profile-title" className="font-display text-3xl font-extrabold leading-none text-atlas-900">Mes informations</h2>
          <dl className="mt-4 rounded-sm border border-line bg-white px-5">
            <Info label="Email" value={user.email} />
            <Info label="Téléphone" value={user.phone} />
            <Info label="CIN" value={user.cin} />
          </dl>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button to="/my-tickets" variant="dark" icon="ticket">Mes billets</Button>
            <Button variant="outline" icon="logout" onClick={logout}>Se déconnecter</Button>
          </div>
        </section>

        <section aria-labelledby="orders-title">
          <h2 id="orders-title" className="font-display text-3xl font-extrabold leading-none text-atlas-900">Historique des commandes</h2>
          <div className="mt-4">
            {loading && <Skeleton className="h-48 w-full" />}
            {error && <ErrorNote>{error}</ErrorNote>}
            {!loading && !error && orders.length === 0 && (
              <EmptyState icon="receipt" title="Aucune commande" action={<Button to="/matches">Voir les matchs</Button>}>
                Tes réservations et leur statut de paiement apparaîtront ici.
              </EmptyState>
            )}
            {orders.length > 0 && (
              <ul className="divide-y divide-line overflow-hidden rounded-sm border border-line bg-white">
                {orders.map((o) => {
                  const payable = o.status === "PENDING" && new Date(o.expiresAt) > Date.now();
                  return (
                    <li key={o._id} className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold text-ink">{o.match?.homeTeam} contre {o.match?.awayTeam}</p>
                        <p className="text-sm text-muted">{o.zone?.name}, {o.quantity} billet{o.quantity > 1 ? "s" : ""}. Commandé le {fmtDateTime(o.createdAt)}</p>
                      </div>
                      <p className="font-display text-2xl font-extrabold text-atlas-900 tnum">{fmtMAD(o.totalMAD)}</p>
                      <StatusBadge kind="order" value={o.status} />
                      {payable && <Link to={`/checkout/${o._id}`} className="font-semibold text-flag-700 underline underline-offset-2">Payer</Link>}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
