import { Link } from "react-router-dom";
import TeamCrest from "./TeamCrest";
import Icon from "./Icon";
import { Badge, Meter, Skeleton } from "./ui";
import { dayKey, fmtDayLong, fmtMAD, fmtTime, fromNow, groupByDay } from "../lib/format";
import { cx } from "../lib/cx";

export const isBookable = (m) => ["OPEN", "SCHEDULED"].includes(m.status);

function Availability({ match }) {
  const { capacity = 0, remaining = 0 } = match;
  if (!capacity) return null;
  if (remaining <= 0) return <Badge tone="bad">Complet</Badge>;
  const taken = 1 - remaining / capacity;
  return (
    <div className="w-full max-w-40">
      <Meter value={taken} label="Places vendues" />
      <p className={cx("mt-1.5 text-sm tnum", remaining / capacity < 0.12 ? "font-semibold text-flood-700" : "text-muted")}>
        {remaining / capacity < 0.12 ? `Dernières places, ${remaining}` : `${remaining.toLocaleString("fr-FR")} places`}
      </p>
    </div>
  );
}

export function FixtureRow({ match }) {
  const bookable = isBookable(match);
  return (
    <li>
      <Link
        to={`/matches/${match._id}`}
        className="group grid items-center gap-x-6 gap-y-3 border-b border-line bg-white px-4 py-5 transition-colors hover:bg-atlas-50 sm:px-6 md:grid-cols-[84px_minmax(0,1.6fr)_minmax(0,1fr)_150px_170px]"
      >
        <div className="flex items-baseline gap-3 md:block">
          <p className="font-display text-4xl font-extrabold leading-none text-atlas-900 tnum">{fmtTime(match.kickoffAt)}</p>
          <p className="text-sm text-muted md:mt-1">{fromNow(match.kickoffAt)}</p>
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <TeamCrest name={match.homeTeam} size={30} />
            <span className="truncate text-lg font-bold text-ink">{match.homeTeam}</span>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <TeamCrest name={match.awayTeam} size={30} />
            <span className="truncate text-lg font-bold text-ink">{match.awayTeam}</span>
          </div>
        </div>

        <div className="min-w-0 text-[15px]">
          <p className="font-semibold text-ink">{match.competition}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-muted">
            <Icon name="pin" size={15} className="shrink-0" />
            <span className="truncate">
              {match.stadium?.name}, {match.stadium?.city}
            </span>
          </p>
        </div>

        <Availability match={match} />

        <div className="flex items-center justify-between gap-4 md:flex-col md:items-end md:justify-center md:gap-2">
          <p className="text-sm text-muted">
            dès <span className="font-display text-2xl font-extrabold text-atlas-900 tnum">{fmtMAD(match.minPriceMAD)}</span>
          </p>
          <span
            className={cx(
              "inline-flex h-10 items-center rounded-sm px-4 text-sm font-semibold",
              bookable ? "bg-flag-600 text-white group-hover:bg-flag-700" : "border border-line text-ink"
            )}
          >
            {bookable ? "Réserver" : "Voir le match"}
          </span>
        </div>
      </Link>
    </li>
  );
}

/** Fixtures grouped by matchday, like a league table of dates. */
export default function Fixtures({ matches }) {
  const days = groupByDay(matches, (m) => m.kickoffAt);
  return (
    <div className="space-y-8">
      {days.map((d) => (
        <section key={d.key} aria-labelledby={`day-${d.key}`}>
          <h3 id={`day-${d.key}`} className="mb-3 flex items-baseline gap-3 font-display text-3xl font-extrabold leading-none text-atlas-900">
            {fmtDayLong(d.date)}
            {dayKey(d.date) === dayKey(Date.now()) && <Badge tone="dark">Aujourd'hui</Badge>}
          </h3>
          <ul className="overflow-hidden rounded-sm border-x border-t border-line">
            {d.items.map((m) => (
              <FixtureRow key={m._id} match={m} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function FixturesSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Chargement des matchs">
      <Skeleton className="h-8 w-56" />
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-24 w-full" />
      ))}
    </div>
  );
}
