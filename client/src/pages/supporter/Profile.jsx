import { useEffect, useState } from "react";
import { KeyRound, Save, UserRound } from "lucide-react";
import { changePassword, updateProfile } from "../../api/auth";
import { USE_MOCK } from "../../api/config";
import { getApiMessage } from "../../api/errors";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import ErrorState from "../../components/supporter/ErrorState";
import PageSkeleton from "../../components/supporter/PageSkeleton";
import { formatPhoneMA, isValidEmail, isValidPhoneMA, normalizePhoneMA } from "../../utils/format";

const EMPTY_PASSWORD = { current: "", next: "", confirm: "" };

export default function Profile() {
  const { user, loading, setCurrentUser } = useAuth();
  const { success, error: toastError } = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", cin: "" });
  const [password, setPassword] = useState(EMPTY_PASSWORD);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        cin: user.cin || "",
      });
    }
  }, [user]);

  if (loading) return <PageSkeleton title="Chargement du profil" rows={4} />;
  if (!user) return null;

  const profileIssues = {
    name: form.name.trim().length < 2 ? "Nom complet requis" : "",
    email: !isValidEmail(form.email) ? "Email invalide" : "",
    phone: !isValidPhoneMA(form.phone) ? "Numéro marocain invalide (06/07)" : "",
  };

  const saveProfile = async (event) => {
    event?.preventDefault();
    if (Object.values(profileIssues).some(Boolean)) {
      setProfileError("Veuillez corriger les champs invalides.");
      return;
    }
    setSavingProfile(true);
    setProfileError("");
    try {
      const updated = await updateProfile({
        id: user.id || user._id,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: normalizePhoneMA(form.phone),
      });
      setCurrentUser({ ...user, ...updated });
      success("Profil mis à jour avec succès");
    } catch (e) {
      setProfileError(getApiMessage(e, "Impossible de mettre à jour votre profil."));
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (event) => {
    event?.preventDefault();
    if (!password.current) {
      setPasswordError("Saisissez votre mot de passe actuel.");
      return;
    }
    if (password.next.length < 6) {
      setPasswordError("Le nouveau mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    if (password.next !== password.confirm) {
      setPasswordError("Les mots de passe ne correspondent pas.");
      return;
    }
    setSavingPassword(true);
    setPasswordError("");
    try {
      const result = await changePassword({
        currentPassword: password.current,
        newPassword: password.next,
      });
      setPassword(EMPTY_PASSWORD);
      success(result?.demo ? "Mot de passe modifié en mode démonstration." : "Mot de passe mis à jour avec succès");
    } catch (e) {
      const message = getApiMessage(e, "Impossible de modifier le mot de passe.");
      setPasswordError(message);
      toastError(message);
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <p className="text-gold-400 font-semibold tracking-[0.2em] uppercase text-xs mb-2">Espace supporter</p>
      <h1 className="font-display font-extrabold italic text-3xl sm:text-4xl text-white mb-2">Mon <span className="text-gold-gradient">profil</span></h1>
      <p className="text-muted mb-8">Gérez vos informations personnelles et la sécurité de votre compte.</p>

      {USE_MOCK && (
        <div className="mb-6 rounded-xl border border-gold-500/25 bg-gold-500/5 p-4 text-sm text-muted" role="note">
          <p className="text-white font-medium mb-1">Mode démonstration</p>
          La mise à jour du profil et du mot de passe est simulée localement en attendant les endpoints serveur.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <Card className="p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-display font-bold italic text-lg text-white mb-5">
            <UserRound size={18} className="text-gold-400" /> Informations personnelles
          </h2>

          {profileError && (
            <div className="mb-4">
              <ErrorState message={profileError} onRetry={() => saveProfile()} />
            </div>
          )}

          <form onSubmit={saveProfile} noValidate className="space-y-4">
            <Input label="Nom complet" name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={profileIssues.name} required autoComplete="name" />
            <Input label="Email" name="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={profileIssues.email} required autoComplete="email" />
            <div>
              <Input label="Téléphone" name="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={profileIssues.phone} placeholder="06XXXXXXXX" required autoComplete="tel" />
              {form.phone && !profileIssues.phone && <p className="mt-1.5 text-xs text-muted">{formatPhoneMA(form.phone)}</p>}
            </div>
            <div>
              <p className="block text-sm text-muted mb-1.5">CIN</p>
              <div className="w-full bg-night-900/60 border border-night-700 rounded-xl px-4 py-3 text-white font-medium">{user.cin || "—"}</div>
              <p className="mt-1.5 text-xs text-muted">Le CIN ne peut pas être modifié.</p>
            </div>
            <Button type="submit" disabled={savingProfile} className="w-full">
              <Save size={17} /> {savingProfile ? "Enregistrement..." : "Enregistrer les modifications"}
            </Button>
          </form>
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-display font-bold italic text-lg text-white mb-5">
            <KeyRound size={18} className="text-gold-400" /> Sécurité
          </h2>

          {passwordError && (
            <div className="mb-4">
              <ErrorState message={passwordError} onRetry={() => savePassword()} />
            </div>
          )}

          <form onSubmit={savePassword} noValidate className="space-y-4">
            <Input label="Mot de passe actuel" name="currentPassword" type="password" value={password.current} onChange={(e) => setPassword({ ...password, current: e.target.value })} required autoComplete="current-password" />
            <Input label="Nouveau mot de passe" name="newPassword" type="password" value={password.next} onChange={(e) => setPassword({ ...password, next: e.target.value })} required minLength={6} autoComplete="new-password" />
            <Input label="Confirmer le nouveau mot de passe" name="confirmPassword" type="password" value={password.confirm} onChange={(e) => setPassword({ ...password, confirm: e.target.value })} error={password.confirm && password.next !== password.confirm ? "Les mots de passe ne correspondent pas" : ""} required autoComplete="new-password" />
            <Button type="submit" variant="secondary" disabled={savingPassword} className="w-full">
              <KeyRound size={17} /> {savingPassword ? "Modification..." : "Modifier le mot de passe"}
            </Button>
          </form>
          <p className="mt-4 text-xs text-muted">Choisissez un mot de passe d&apos;au moins 6 caractères, avec des chiffres et des lettres.</p>
        </Card>
      </div>
    </div>
  );
}
