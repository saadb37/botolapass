const MESSAGES = {
  "Invalid credentials": "Identifiants incorrects. Veuillez réessayer.",
  "Identifier and password are required": "L'identifiant et le mot de passe sont requis.",
  "All fields are required": "Tous les champs sont obligatoires.",
  "Password must be at least 6 characters": "Le mot de passe doit contenir au moins 6 caractères.",
  "Account disabled": "Ce compte est désactivé.",
  "email already exists": "Cette adresse e-mail est déjà utilisée.",
  "phone already exists": "Ce numéro de téléphone est déjà utilisé.",
  "cin already exists": "Ce CIN est déjà utilisé.",
  "Must be unique": "Cette valeur est déjà utilisée.",
  "Match not found": "Match introuvable.",
  "Zone not found": "Zone introuvable.",
  "Order not found": "Commande introuvable.",
  "Ticket not found": "Billet introuvable.",
  "Not enough seats available in this zone": "Plus assez de places dans cette zone.",
  "Not enough seats available": "Plus assez de places disponibles.",
  "Quantity must be between 1 and 4": "La quantité doit être comprise entre 1 et 4.",
  "Match is not open for booking": "Les réservations ne sont pas ouvertes pour ce match.",
  "Zone does not belong to this match stadium": "Cette zone n'appartient pas au stade de ce match.",
  "QR code available 4 hours before kickoff": "Le QR code sera disponible 4 heures avant le coup d'envoi.",
  "Ticket is not valid": "Ce billet n'est pas valide.",
  "Ticket QR payload is invalid": "Le QR code de ce billet est invalide.",
  "Order expired": "Cette commande a expiré.",
  "orderId is required": "Référence de commande manquante.",
  "matchId, zoneId and quantity are required": "Veuillez sélectionner un match, une zone et une quantité.",
};

export function translateMessage(message) {
  if (typeof message !== "string") return message;
  if (MESSAGES[message]) return MESSAGES[message];
  const match = message.match(/^Order cannot be confirmed \(status: (.+)\)$/);
  if (match) return `Cette commande ne peut pas être confirmée (statut : ${match[1]}).`;
  return message;
}

export function translateErrors(errors) {
  if (!Array.isArray(errors)) return errors;
  return errors.map((item) => ({ ...item, message: translateMessage(item.message) }));
}

export function getApiMessage(error, fallback = "Une erreur est survenue. Veuillez réessayer.") {
  const message = error?.response?.data?.message;
  if (message) return translateMessage(message);
  if (!error?.response || error?.code === "ERR_NETWORK") {
    return "Le service est indisponible. Vérifiez votre connexion et réessayez.";
  }
  return fallback;
}
