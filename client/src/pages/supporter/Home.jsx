import { useEffect } from "react";
import { Link } from "react-router-dom";
import TeamCrest from "../../components/TeamCrest";
import Icon from "../../components/Icon";
import Fixtures, { FixturesSkeleton, isBookable } from "../../components/Fixtures";
import { Button, EmptyState, ErrorNote, Skeleton } from "../../components/ui";
import { useMatches } from "../../lib/useMatches";
import { useCountdown } from "../../lib/useCountdown";
import { fmtDayLong, fmtMAD, fmtTime } from "../../lib/format";

function Digit({ value, unit }) {
  return (
    <div className="min-w-14 text-center">
      <p className="font-display text-4xl font-extrabold leading-none text-atlas-900 tnum">{String(value).padStart(2, "0")}</p>
      <p className="mt-1 text-xs text-muted">{unit}</p>
    </div>
  );
}

function HeroTicket({ match }) {
  const c = useCountdown(match.kickoffAt);
  return (
    <Link
      to={`/matches/${match._id}`}
      className="group relative block w-full max-w-md overflow-hidden rounded-sm bg-white text-ink shadow-lift lg:rotate-[1.5deg] lg:transition-transform lg:hover:rotate-0"
      aria-label={`Prochain match : ${match.homeTeam} contre ${match.awayTeam}`}
    >
      <div className="scarf" aria-hidden="true" />
      <div className="p-6">
        <p className="font-semibold text-muted">Prochain match</p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex flex-1 flex-col items-center gap-2 text-center">
            <TeamCrest name={match.homeTeam} size={64} />
            <p className="font-display text-2xl font-extrabold leading-none">{match.homeTeam}</p>
          </div>
          <p className="font-display text-3xl font-extrabold text-flag-600">VS</p>
          <div className="flex flex-1 flex-col items-center gap-2 text-center">
            <TeamCrest name={match.awayTeam} size={64} />
            <p className="font-display text-2xl font-extrabold leading-none">{match.awayTeam}</p>
          </div>
        </div>
        <p className="mt-5 text-center font-semibold">{match.competition}</p>
        <p className="mt-1 text-center text-muted">
          {fmtDayLong(match.kickoffAt)}, {fmtTime(match.kickoffAt)}
        </p>
        <p className="text-center text-muted">{match.stadium?.name}, {match.stadium?.city}</p>
      </div>
      <div className="relative border-t-2 border-dashed border-line px-6 pb-6 pt-5">
        <span className="absolute -left-3 -top-3 size-6 rounded-full bg-atlas-800" aria-hidden="true" />
        <span className="absolute -right-3 -top-3 size-6 rounded-full bg-atlas-800" aria-hidden="true" />
        {c && !c.done && (
          <div className="mb-5 flex justify-center gap-3" role="timer" aria-label="Temps avant le coup d'envoi">
            <Digit value={c.days} unit="jours" />
            <Digit value={c.hours} unit="heures" />
            <Digit value={c.minutes} unit="min" />
            <Digit value={c.seconds} unit="sec" />
          </div>
        )}
        <div className="flex items-center justify-between gap-4">
          <p className="text-muted">
            dès <span className="font-display text-3xl font-extrabold text-atlas-900 tnum">{fmtMAD(match.minPriceMAD)}</span>
          </p>
          <span className="inline-flex h-11 items-center rounded-sm bg-flag-600 px-5 font-semibold text-white group-hover:bg-flag-700">
            {isBookable(match) ? "Réserver" : "Voir le match"}
          </span>
        </div>
      </div>
    </Link>
  );
}

const STEPS = [
  ["Choisis ton match", "Botola Pro Inwi ou Coupe du Trône, filtre par équipe, ville ou compétition."],
  ["Clique ta tribune", "Le plan du stade montre les prix et les places restantes. Tu réserves de 1 à 4 billets."],
  ["Règle avec ta référence CTM", "Tes places sont gardées 15 minutes le temps de payer."],
  ["Montre ton QR code", "Un billet nominatif, dont le QR code s'active 4 h avant le coup d'envoi."],
];

export default function Home() {
  const { matches, loading, error, reload } = useMatches();
  const next = matches.find((m) => m.status === "OPEN") || matches[0];

  useEffect(() => {
    document.title = "BotolaPass, la billetterie du football marocain";
  }, []);

  return (
    <>
      <section className="on-dark zellige relative overflow-hidden bg-atlas-800 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.25fr_1fr] lg:pb-24 lg:pt-20">
          <div>
            <h1 className="font-display text-[clamp(3.6rem,10vw,8.5rem)] font-black uppercase leading-[0.86]">
              Ta tribune
              <br />
              t'attend.
            </h1>
            <p className="mt-7 max-w-xl text-lg text-white/85 sm:text-xl">
              Réserve ta place pour la Botola Pro Inwi et la Coupe du Trône en quelques clics, paie avec CTM et garde ton billet nominatif dans ta poche.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button to="/matches" size="lg">Voir les matchs</Button>
              <Button href="#comment" variant="onDark" size="lg">Comment ça marche</Button>
            </div>
          </div>
          <div className="flex justify-center lg:justify-end">
            {loading ? <Skeleton className="h-96 w-full max-w-md bg-white/20" /> : next ? <HeroTicket match={next} /> : null}
          </div>
        </div>
        <div className="scarf" aria-hidden="true" />
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6" aria-labelledby="next-matches">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 id="next-matches" className="font-display text-5xl font-extrabold leading-none text-atlas-900">Prochains matchs</h2>
          <Link to="/matches" className="inline-flex items-center gap-2 font-semibold text-atlas-800 underline underline-offset-4 hover:text-flag-700">
            Tous les matchs <Icon name="arrow-right" size={18} />
          </Link>
        </div>
        {loading && <FixturesSkeleton />}
        {error && <ErrorNote onRetry={reload}>{error}</ErrorNote>}
        {!loading && !error && matches.length === 0 && (
          <EmptyState icon="calendar" title="Aucun match programmé">
            La billetterie ouvre dès que les prochaines affiches sont publiées. Reviens bientôt.
          </EmptyState>
        )}
        {!loading && !error && matches.length > 0 && <Fixtures matches={matches.slice(0, 6)} />}
      </section>

      <section id="comment" className="border-y border-line bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="font-display text-5xl font-extrabold leading-none text-atlas-900">De l'affiche au portail</h2>
          <ol className="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-4">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="relative border-t-4 border-atlas-800 pt-5">
                <p className="font-display text-6xl font-black leading-none text-flag-600 tnum" aria-hidden="true">{i + 1}</p>
                <h3 className="mt-3 text-xl font-bold text-ink">{title}</h3>
                <p className="mt-2 text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="on-dark zellige bg-atlas-900 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1.2fr_1fr] md:py-20">
          <div>
            <h2 className="font-display text-5xl font-black uppercase leading-[0.92] sm:text-6xl">
              Un QR code qui ne s'allume qu'à H-4.
            </h2>
            <p className="mt-5 max-w-xl text-lg text-white/85">
              Chaque billet est nominatif et signé côté serveur. Son QR code reste verrouillé jusqu'à quatre heures avant le coup d'envoi, ce qui rend les captures d'écran et les reventes inutiles bien avant le match.
            </p>
            <ul className="mt-6 space-y-3 text-white/90">
              {["Signature HMAC vérifiée par le serveur", "Stock contrôlé avant chaque commande", "Une commande de 1 à 4 billets, rien de plus"].map((t) => (
                <li key={t} className="flex items-center gap-3"><Icon name="check" size={20} className="text-flood-400" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="flex justify-center">
            <div className="grid size-56 place-items-center rounded-sm bg-white text-atlas-900">
              <div className="text-center">
                <Icon name="lock" size={44} className="mx-auto" />
                <p className="mt-3 font-display text-6xl font-black leading-none text-flag-600">H-4</p>
                <p className="mt-1 text-sm font-semibold text-muted">avant le coup d'envoi</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
