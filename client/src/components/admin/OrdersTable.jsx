import { StatusBadge } from "../ui";
import TeamCrest from "../TeamCrest";
import { table, tableWrap, td, th, num } from "./tableStyles";
import { fmtDateTime, fmtMAD } from "../../lib/format";

// Clubs see who bought. The super-admin only sees which club sold: supporters stay private.
export default function OrdersTable({ orders, showClient = true }) {
  return (
    <div className={tableWrap}>
      <table className={table}>
        <caption className="sr-only">Commandes</caption>
        <thead>
          <tr>
            <th className={th} scope="col">Date</th>
            <th className={th} scope="col">{showClient ? "Client" : "Club"}</th>
            <th className={th} scope="col">Match</th>
            <th className={`${th} ${num}`} scope="col">Total</th>
            <th className={th} scope="col">Statut</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id} className="group">
              <td className={`${td} whitespace-nowrap`}>{fmtDateTime(o.createdAt)}</td>
              {showClient ? (
                <td className={td}><p className="font-semibold">{o.user?.name || "Compte supprimé"}</p><p className="text-sm text-muted">{o.user?.email}</p></td>
              ) : (
                <td className={td}><span className="inline-flex items-center gap-2 font-semibold"><TeamCrest name={o.match?.homeTeam || "-"} size={22} />{o.match?.homeTeam}</span></td>
              )}
              <td className={td}>{o.match?.homeTeam} contre {o.match?.awayTeam}<p className="text-sm text-muted">{o.zone?.name}, {o.quantity} billet{o.quantity > 1 ? "s" : ""}</p></td>
              <td className={`${td} ${num} font-semibold`}>{fmtMAD(o.totalMAD)}</td>
              <td className={td}><StatusBadge kind="order" value={o.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
