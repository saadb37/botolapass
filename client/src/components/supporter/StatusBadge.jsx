import Badge from "../ui/Badge";

const MAP = {
  PENDING: { label: "En attente", variant: "warning" },
  CONFIRMED: { label: "Confirmée", variant: "green" },
  FAILED: { label: "Échouée", variant: "danger" },
  CANCELLED: { label: "Annulée", variant: "muted" },
  EXPIRED: { label: "Expirée", variant: "danger" },
  OPEN: { label: "Disponible", variant: "green" },
  SCHEDULED: { label: "Bientôt", variant: "gold" },
  CLOSED: { label: "Complet", variant: "warning" },
  FINISHED: { label: "Terminé", variant: "muted" },
  VALID: { label: "Valide", variant: "green" },
  USED: { label: "Utilisé", variant: "muted" },
};

export default function StatusBadge({ status, className = "" }) {
  const s = MAP[status] || { label: status || "—", variant: "muted" };
  return <Badge variant={s.variant} className={className}>{s.label}</Badge>;
}
