import { ArrowRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Button from "../ui/Button";
import ZelligePattern from "../ui/ZelligePattern";

export default function FinalCta() {
  const { user } = useAuth();

  return (
    <section className="relative overflow-hidden">
      <div className="bg-gold-gradient">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 text-center">
          <ZelligePattern opacity={0.07} className="mix-blend-multiply" />
          <div className="relative">
            <p className="text-night-950/70 font-semibold tracking-[0.2em] uppercase text-xs mb-3">Le stade vous attend</p>
            <h2 className="font-display font-extrabold italic text-3xl sm:text-4xl lg:text-5xl text-night-950 leading-tight">
              Prêt pour le coup d&apos;envoi ?
            </h2>
            <p className="mt-4 text-night-950/80 text-lg max-w-2xl mx-auto">
              Rejoignez des milliers de supporters et réservez votre prochain billet en quelques clics.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Button to="/matches" size="lg" className="!bg-night-950 !text-gold-400 hover:!bg-night-900 shadow-xl">
                Voir les matchs <ArrowRight size={18} />
              </Button>
              {user ? (
                <Button to="/tickets" size="lg" variant="ghost" className="!text-night-950 border border-night-950/30 hover:!bg-night-950/10">
                  Mes billets
                </Button>
              ) : (
                <Button to="/register" size="lg" variant="ghost" className="!text-night-950 border border-night-950/30 hover:!bg-night-950/10">
                  Créer un compte
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
