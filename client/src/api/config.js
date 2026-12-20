// Flag unique pour les endpoints encore absents du backend (profil / mot de passe).
// Le reste de l'application appelle toujours l'API réelle.
// Passer à false dès que PATCH /auth/me et POST /auth/change-password existent.
export const USE_MOCK = true;

export const MOCK_DELAY = 350;
