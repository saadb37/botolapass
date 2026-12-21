import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import TeamCrest from "../../components/TeamCrest";
import Icon from "../../components/Icon";
import { LogoMark } from "../../components/Logo";
import Fixtures, { FixturesSkeleton, isBookable } from "../../components/Fixtures";
import { Marquee, Reveal, Rosette, Spotlight, Tilt } from "../../components/motion";
import { Button, EmptyState, ErrorNote, Skeleton } from "../../components/ui";
import { useMatches } from "../../lib/useMatches";
import { useCountdown } from "../../lib/useCountdown";
import { fmtDayLong, fmtMAD, fmtTime } from "../../lib/format";

function Digit({ value, unit }) {
  const text = String(value).padStart(2, "0");
  return (
    <div className="min-w-14 rounded-lg bg-navy-950/60 px-2 py-2 text-center ring-1 ring-white/8">
      <p className="overflow-hidden font-display text-4xl font-extrabold leading-none text-gold-300 tnum">
        <span key={text} className="tick">{text}</span>
      </p>
      <p className="mt-1 text-xs text-muted">{unit}</p>
    </div>
  );
}

function HeroTicket({ match }) {
  const c = useCountdown(match.kickoffAt);
  return (
    <Link
      to={`/matches/${match._id}`}
      className="group relative block w-full overflow-hidden rounded-2xl border border-gold-400/25 bg-navy-700 text-ink shadow-lift"
      aria-label={`Prochain match : ${match.homeTeam} contre ${match.awayTeam}`}
    >
      <div className="scarf" aria-hidden="true" />
      <div className="p-6">
        <p className="flex items-center gap-2 font-semibold text-gold-300">
          <span className="blink size-2 rounded-full bg-jade-400" aria-hidden="true" />
          Prochain match
        </p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex flex-1 flex-col items-center gap-2 text-center">
            <TeamCrest name={match.homeTeam} size={64} className="transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" />
            <p className="font-display text-2xl font-extrabold leading-none text-white">{match.homeTeam}</p>
          </div>
          <p className="gold-text font-display text-3xl font-extrabold">VS</p>
          <div className="flex flex-1 flex-col items-center gap-2 text-center">
            <TeamCrest name={match.awayTeam} size={64} className="transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110" />
            <p className="font-display text-2xl font-extrabold leading-none text-white">{match.awayTeam}</p>
          </div>
        </div>
        <p className="mt-5 text-center font-semibold text-white">{match.competition}</p>
        <p className="mt-1 text-center text-muted">
          {fmtDayLong(match.kickoffAt)}, {fmtTime(match.kickoffAt)}
        </p>
        <p className="text-center text-muted">{match.stadium?.name}, {match.stadium?.city}</p>
      </div>
      <div className="relative border-t-2 border-dashed border-white/15 px-6 pb-6 pt-5">
        <span className="absolute -left-3 -top-3 size-6 rounded-full bg-navy-900" aria-hidden="true" />
        <span className="absolute -right-3 -top-3 size-6 rounded-full bg-navy-900" aria-hidden="true" />
        {c && !c.done && (
          <div className="mb-5 flex justify-center gap-2.5" role="timer" aria-label="Temps avant le coup d'envoi">
            <Digit value={c.days} unit="jours" />
            <Digit value={c.hours} unit="heures" />
            <Digit value={c.minutes} unit="min" />
            <Digit value={c.seconds} unit="sec" />
          </div>
        )}
        <div className="flex items-center justify-between gap-4">
          <p className="text-muted">
            dès <span className="font-display text-3xl font-extrabold text-gold-300 tnum">{fmtMAD(match.minPriceMAD)}</span>
          </p>
          <span className="btn-gold btn-shine inline-flex h-11 items-center rounded-md px-5 font-bold text-navy-950">
            {isBookable(match) ? "Réserver" : "Voir le match"}
          </span>
        </div>
      </div>
    </Link>
  );
}

const STEPS = [
  ["Choisis ton match", "Botola Pro Inwi ou Coupe du Trône, filtre par équipe, ville ou compétition.", "calendar"],
  ["Clique ta tribune", "Le plan du stade montre les prix et les places restantes. Tu réserves de 1 à 4 billets.", "stadium"],
  ["Règle avec ta référence CTM", "Tes places sont gardées 15 minutes le temps de payer.", "wallet"],
  ["Montre ton QR code", "Un billet nominatif, dont le QR code s'active 4 h avant le coup d'envoi.", "qr"],
];

export default function Home() {
  const { matches, loading, error, reload } = useMatches();
  const next = matches.find((m) => m.status === "OPEN") || matches[0];

  const clubs = useMemo(() => {
    const names = new Set();
    matches.forEach((m) => {
      names.add(m.homeTeam);
      names.add(m.awayTeam);
    });
    return [...names];
  }, [matches]);

  useEffect(() => {
    document.title = "BotolaPass, la billetterie du football marocain";
  }, []);

  return (
    <>
      <Spotlight className="zellige relative overflow-hidden bg-navy-800 text-white">
        {/* Rosettes from the corners of the logo artwork */}
        <Rosette className="spin-slow pointer-events-none absolute -left-40 -top-40 size-[34rem] text-gold-400/15" />
        <Rosette className="spin-rev pointer-events-none absolute -bottom-52 right-[-12rem] size-[44rem] text-gold-400/12" />
        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-14 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:pb-24 lg:pt-20">
          <div>
            <h1 className="font-display text-[clamp(3.6rem,10vw,8.5rem)] font-black uppercase leading-[0.86]">
              <span className="rise" style={{ "--i": 0 }}><span>Ta tribune</span></span>
              <span className="rise" style={{ "--i": 1 }}><span className="gold-text pr-2">t'attend.</span></span>
            </h1>
            <p className="fade-up mt-7 max-w-xl text-lg text-white/80 sm:text-xl" style={{ "--i": 1 }}>
              Réserve ta place pour la Botola Pro Inwi et la Coupe du Trône en quelques clics, paie avec CTM et garde ton billet nominatif dans ta poche.
            </p>
            <div className="fade-up mt-9 flex flex-wrap gap-3" style={{ "--i": 2 }}>
              <Button to="/matches" size="lg">Voir les matchs</Button>
              <Button href="#comment" variant="onDark" size="lg">Comment ça marche</Button>
            </div>
          </div>

          <div className="fade-up relative mx-auto w-full max-w-md lg:ml-auto" style={{ "--i": 2 }}>
            <div className="pointer-events-none absolute left-1/2 top-1/2 size-72 -translate-x-1/2 -translate-y-1/2" aria-hidden="true">
              <span className="ring inset-0" style={{ "--i": 0 }} />
              <span className="ring inset-0" style={{ "--i": 1 }} />
              <span className="ring inset-0" style={{ "--i": 2 }} />
            </div>
            <LogoMark size={104} className="float absolute -right-6 -top-14 z-20 drop-shadow-[0_18px_28px_rgba(0,0,0,0.55)]" />
            {loading ? (
              <Skeleton className="h-96 w-full rounded-2xl" />
            ) : next ? (
              <Tilt className="relative z-10 rounded-2xl">
                <HeroTicket match={next} />
              </Tilt>
            ) : null}
          </div>
        </div>
        <div className="scarf" aria-hidden="true" />
      </Spotlight>

      {clubs.length > 0 && (
        <div className="border-b border-line bg-navy-900 py-5">
          <Marquee label="Clubs à l'affiche">
            {clubs.map((name) => (
              <span key={name} className="mx-7 inline-flex items-center gap-3 whitespace-nowrap">
                <TeamCrest name={name} size={26} />
                <span className="font-display text-2xl font-extrabold uppercase text-white/70">{name}</span>
                <span className="twinkle ml-4 text-gold-400" style={{ "--dl": `${(name.length % 5) * 0.4}s` }} aria-hidden="true">✦</span>
              </span>
            ))}
          </Marquee>
        </div>
      )}

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6" aria-labelledby="next-matches">
        <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 id="next-matches" className="font-display text-5xl font-extrabold leading-none text-white">Prochains matchs</h2>
          <Link to="/matches" className="group inline-flex items-center gap-2 font-semibold text-gold-300 hover:text-gold-200">
            Tous les matchs <Icon name="arrow-right" size={18} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
        {loading && <FixturesSkeleton />}
        {error && <ErrorNote onRetry={reload}>{error}</ErrorNote>}
        {!loading && !error && matches.length === 0 && (
          <EmptyState icon="calendar" title="Aucun match programmé">
            La billetterie ouvre dès que les prochaines affiches sont publiées. Reviens bientôt.
          </EmptyState>
        )}
        {!loading && !error && matches.length > 0 && <Fixtures matches={matches.slice(0, 6)} />}
      </section>

      <section id="comment" className="border-y border-line bg-navy-900 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <h2 className="font-display text-5xl font-extrabold leading-none text-white">De l'affiche au portail</h2>
          </Reveal>
          <ol className="mt-10 grid gap-5 md:grid-cols-4">
            {STEPS.map(([title, text, icon], i) => (
              <Reveal as="li" key={title} delay={i + 1} className="group relative overflow-hidden rounded-xl border border-line bg-card p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-gold-400/50 hover:shadow-glow">
                <p className="absolute -right-2 -top-4 font-display text-[7rem] font-black leading-none text-white/[0.04] transition-colors duration-300 group-hover:text-gold-400/15 tnum" aria-hidden="true">{i + 1}</p>
                <span className="grid size-12 place-items-center rounded-full bg-gold-400/12 text-gold-400 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                  <Icon name={icon} size={24} />
                </span>
                <h3 className="relative mt-5 text-xl font-bold text-white">{title}</h3>
                <p className="relative mt-2 text-muted">{text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="zellige bg-navy-800 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1.2fr_1fr] md:py-20">
          <Reveal>
            <h2 className="font-display text-5xl font-black uppercase leading-[0.92] sm:text-6xl">
              Un QR code qui ne s'allume qu'à H-4.
            </h2>
            <p className="mt-5 max-w-xl text-lg text-white/80">
              Chaque billet est nominatif et signé côté serveur. Son QR code reste verrouillé jusqu'à quatre heures avant le coup d'envoi, ce qui rend les captures d'écran et les reventes inutiles bien avant le match.
            </p>
            <ul className="mt-6 space-y-3 text-white/90">
              {["Signature HMAC vérifiée par le serveur", "Stock contrôlé avant chaque commande", "Une commande de 1 à 4 billets, rien de plus"].map((t) => (
                <li key={t} className="flex items-center gap-3"><Icon name="check" size={20} className="text-gold-400" />{t}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={2} className="flex justify-center">
            <div className="relative grid size-64 place-items-center">
              <span className="ring inset-0" style={{ "--i": 0 }} />
              <span className="ring inset-0" style={{ "--i": 1 }} />
              <div className="foil relative grid size-56 place-items-center rounded-2xl text-navy-950 shadow-glow">
                <div className="text-center">
                  <Icon name="lock" size={44} className="wiggle mx-auto" />
                  <p className="mt-3 font-display text-6xl font-black leading-none">H-4</p>
                  <p className="mt-1 text-sm font-semibold text-navy-800">avant le coup d'envoi</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
