import { Search, Armchair, CreditCard, QrCode } from "lucide-react";
import SectionTitle from "../ui/SectionTitle";

const steps = [
  { icon: Search, title: "Choisissez votre match", desc: "Parcourez le calendrier et trouvez l'affiche qui vous fait vibrer." },
  { icon: Armchair, title: "Sélectionnez votre zone", desc: "Choisissez votre tribune sur le plan interactif du stade." },
  { icon: CreditCard, title: "Payez via CTM", desc: "Réglez simplement et en toute confiance avec le paiement CTM." },
  { icon: QrCode, title: "Recevez votre billet QR", desc: "Votre billet nominatif sécurisé, disponible 4 h avant le coup d'envoi." },
];

export default function HowItWorks() {
  return (
    <section className="py-20 sm:py-24 bg-night-950 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionTitle
          eyebrow="Comment ça marche"
          title="Votre billet en"
          highlight="4 étapes"
          subtitle="Un parcours simple, rapide et sécurisé du choix du match jusqu'à l'entrée au stade."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="relative bg-night-800 border border-night-700 rounded-2xl p-6 hover:border-gold-500/30 transition-colors">
                <div className="flex items-center justify-between mb-5">
                  <div className="h-12 w-12 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center text-gold-400">
                    <Icon size={22} />
                  </div>
                  <span className="font-display font-extrabold italic text-3xl text-night-700">0{i + 1}</span>
                </div>
                <h3 className="font-display font-bold italic text-lg text-white mb-2">{s.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
