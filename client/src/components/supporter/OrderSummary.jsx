import Card from "../ui/Card";
import { formatPriceDH } from "../../utils/format";

export default function OrderSummary({ match, zone, quantity, unitPrice, total, children }) {
  return (
    <Card className="p-5 sm:p-6">
      <h3 className="font-display font-bold italic text-lg text-white mb-4">Récapitulatif</h3>
      <dl className="space-y-3 text-sm">
        <div className="flex justify-between gap-4"><dt className="text-muted">Match</dt><dd className="text-white text-right">{match?.homeTeam} vs {match?.awayTeam}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-muted">Zone</dt><dd className="text-white">{zone?.name || "—"}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-muted">Quantité</dt><dd className="text-white">{quantity} billet(s)</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-muted">Prix unitaire</dt><dd className="text-white">{formatPriceDH(unitPrice)}</dd></div>
        <div className="border-t border-night-700 pt-3 flex justify-between items-center">
          <dt className="text-white font-medium">Total</dt>
          <dd className="font-display font-extrabold italic text-2xl text-gold-gradient">{formatPriceDH(total)}</dd>
        </div>
      </dl>
      {children && <div className="mt-5">{children}</div>}
    </Card>
  );
}
