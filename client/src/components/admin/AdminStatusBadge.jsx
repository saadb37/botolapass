import Badge from "../../components/ui/Badge";

const MATCH_STATUS = {
  OPEN: { variant: "green", label: "Ouvert" },
  SCHEDULED: { variant: "gold", label: "À venir" },
  CLOSED: { variant: "muted", label: "Fermé" },
  FINISHED: { variant: "muted", label: "Terminé" },
};

const ORDER_STATUS = {
  CONFIRMED: { variant: "green", label: "Confirmée" },
  PENDING: { variant: "warning", label: "En attente" },
  EXPIRED: { variant: "muted", label: "Expirée" },
  FAILED: { variant: "danger", label: "Échouée" },
  CANCELLED: { variant: "muted", label: "Annulée" },
};

const TICKET_STATUS = {
  VALID: { variant: "green", label: "Valide" },
  USED: { variant: "muted", label: "Utilisé" },
  CANCELLED: { variant: "danger", label: "Annulé" },
};

const MAPS = { match: MATCH_STATUS, order: ORDER_STATUS, ticket: TICKET_STATUS };

export default function AdminStatusBadge({ kind = "match", status }) {
  const entry = MAPS[kind]?.[status] || { variant: "muted", label: status || "—" };
  return <Badge variant={entry.variant}>{entry.label}</Badge>;
}
