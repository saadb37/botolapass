// The API answers in English; the interface speaks French.
const EXACT = {
  "Invalid credentials": "Identifiants incorrects. Vérifie ton email, téléphone ou CIN et ton mot de passe.",
  "Account disabled": "Ce compte est désactivé. Contacte l'administration.",
  "Authentication required": "Connecte-toi pour continuer.",
  "Invalid or expired token": "Ta session a expiré. Reconnecte-toi.",
  "Forbidden": "Tu n'as pas accès à cette page.",
  "All fields are required": "Tous les champs sont obligatoires.",
  "Password must be at least 6 characters": "Le mot de passe doit contenir au moins 6 caractères.",
  "Match not found": "Ce match est introuvable.",
  "Match is not open for booking": "La billetterie de ce match est fermée.",
  "Zone not found": "Cette zone est introuvable.",
  "Not enough seats available in this zone": "Il ne reste plus assez de places dans cette zone.",
  "Not enough seats available": "Il ne reste plus assez de places dans cette zone.",
  "Quantity must be between 1 and 4": "Tu peux réserver de 1 à 4 billets par commande.",
  "Order not found": "Cette commande est introuvable.",
  "Order expired": "Cette commande a expiré. Recommence ta réservation.",
  "Ticket not found": "Ce billet est introuvable.",
  "Ticket is not valid": "Ce billet n'est plus valide.",
  "QR code available 4 hours before kickoff": "Le QR code s'active 4 heures avant le coup d'envoi.",
  "Stadium has matches": "Ce stade a des matchs programmés, il ne peut pas être supprimé.",
  "Zone has orders": "Cette zone a des commandes, elle ne peut pas être supprimée.",
  "Network Error": "Impossible de joindre le serveur. Vérifie ta connexion.",
};

const FIELDS = { email: "Cet email", phone: "Ce numéro de téléphone", cin: "Ce CIN" };

export function errMsg(err, fallback = "Une erreur est survenue. Réessaie dans un instant.") {
  const raw = err?.response?.data?.message || err?.message;
  if (!raw) return fallback;
  if (EXACT[raw]) return EXACT[raw];
  const dup = /^(\w+) already exists$/.exec(raw);
  if (dup) return `${FIELDS[dup[1]] || "Cette valeur"} est déjà utilisé.`;
  const status = /^Order cannot be confirmed \(status: (\w+)\)$/.exec(raw);
  if (status) return "Cette commande ne peut plus être payée.";
  return /[^\u0000-\u007f]/.test(raw) ? raw : fallback;
}
