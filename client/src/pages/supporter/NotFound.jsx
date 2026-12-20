import { useEffect } from "react";
import { Button } from "../../components/ui";

export default function NotFound() {
  useEffect(() => {
    document.title = "Page introuvable, BotolaPass";
  }, []);
  return (
    <div className="on-dark zellige grid min-h-[60vh] place-items-center bg-atlas-800 px-4 py-20 text-white">
      <div className="max-w-xl">
        <p className="font-display text-[9rem] font-black leading-[0.8] text-flood-400 sm:text-[12rem]">404</p>
        <h1 className="mt-4 font-display text-5xl font-black uppercase leading-none">Hors-jeu</h1>
        <p className="mt-3 text-lg text-white/85">Cette page n'existe pas ou a été déplacée. Reviens au catalogue pour trouver ton prochain match.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button to="/matches" size="lg">Voir les matchs</Button>
          <Button to="/" variant="onDark" size="lg">Accueil</Button>
        </div>
      </div>
    </div>
  );
}
