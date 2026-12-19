import { ShieldCheck, ScanLine, Map, Clock3 } from "lucide-react";
import SectionTitle from "../ui/SectionTitle";
import Card from "../ui/Card";

const features = [
  { icon: ShieldCheck, title: "Billet numérique nominatif", desc: "Chaque billet est lié à votre identité pour une expérience sûre et personnelle." },
  { icon: ScanLine, title: "QR signé anti-fraude", desc: "Un code QR unique et signé, vérifié à l'entrée pour bloquer toute contrefaçon." },
  { icon: Map, title: "Plan de stade interactif", desc: "Visualisez les tribunes et choisissez votre zone en un coup d'œil." },
  { icon: Clock3, title: "Plus de files d'attente", desc: "Réservez depuis chez vous et accédez au stade en toute fluidité." },
];

export default function WhyBotolaPass() {
  return (
    <section className="py-20 sm:py-24 bg-night-900/40 border-y border-night-700/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionTitle
          eyebrow="Pourquoi BotolaPass"
          title="Conçu pour les vrais"
          highlight="supporters"
          subtitle="Une plateforme moderne qui met la passion, la sécurité et la simplicité au premier plan."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <Card key={f.title} hover className="p-6">
                <div className="h-12 w-12 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center text-gold-400 mb-5">
                  <Icon size={22} />
                </div>
                <h3 className="font-display font-bold italic text-lg text-white mb-2">{f.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{f.desc}</p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
