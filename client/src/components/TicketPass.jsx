import { Link } from "react-router-dom";
import TeamCrest from "./TeamCrest";
import Icon from "./Icon";
import { StatusBadge } from "./ui";
import { countdownText, useCountdown } from "../lib/useCountdown";
import { fmtDayLong, fmtDateTime, fmtTime, qrAvailableAt, ticketCode } from "../lib/format";

/** Decorative locked QR: same look as a QR, no real data in it. */
function LockedQr({ seed }) {
  const n = 21;
  let h = 0;
  for (const c of String(seed)) h = (h * 33 + c.charCodeAt(0)) >>> 0;
  const rnd = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 4294967296);
  const finder = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  const cells = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!finder(x, y) && rnd() > 0.52) cells.push([x, y]);
  const eye = (x, y) => (
    <g key={`${x}${y}`}>
      <rect x={x} y={y} width="7" height="7" fill="#101a24" />
      <rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" />
      <rect x={x + 2} y={y + 2} width="3" height="3" fill="#101a24" />
    </g>
  );
  return (
    <svg viewBox={`0 0 ${n} ${n}`} className="size-full blur-[3px]" aria-hidden="true">
      {eye(0, 0)}
      {eye(n - 7, 0)}
      {eye(0, n - 7)}
      {cells.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#101a24" />)}
    </svg>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-gold-300/80">{label}</dt>
      <dd className="font-display text-3xl font-extrabold leading-tight text-white tnum">{value || "-"}</dd>
    </div>
  );
}

/** Full ticket: scarf-striped body on the left, QR stub on the right. */
export default function TicketPass({ ticket, holder, qr, qrLoading, qrError, onRetry }) {
  const m = ticket.match;
  const unlockAt = qrAvailableAt(m.kickoffAt);
  const c = useCountdown(unlockAt);
  const locked = !c?.done;
  const seatNo = String(ticket.seat || "").split("-").pop();

  return (
    <article className="ticket-in print-flat overflow-hidden rounded-2xl shadow-lift md:flex" aria-label={`Billet ${m.homeTeam} contre ${m.awayTeam}`}>
      <div className="zellige relative flex-1 bg-navy-700 text-white">
        <div className="scarf" aria-hidden="true" />
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <p className="font-semibold text-gold-300">{m.competition}</p>
            <StatusBadge kind="ticket" value={ticket.status} />
          </div>
          <div className="mt-5 flex items-center gap-4 sm:gap-6">
            <TeamCrest name={m.homeTeam} size={56} />
            <h1 className="font-display text-4xl font-extrabold leading-[0.95] sm:text-6xl">
              {m.homeTeam}
              <span className="block text-2xl font-bold text-gold-400 sm:text-3xl">contre</span>
              {m.awayTeam}
            </h1>
            <TeamCrest name={m.awayTeam} size={56} className="ml-auto" />
          </div>
          <p className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-lg font-semibold">
            <span className="inline-flex items-center gap-2"><Icon name="calendar" size={18} />{fmtDayLong(m.kickoffAt)}, {fmtTime(m.kickoffAt)}</span>
            <span className="inline-flex items-center gap-2"><Icon name="pin" size={18} />{m.stadium?.name}, {m.stadium?.city}</span>
          </p>
          <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-gold-400/25 pt-6 sm:grid-cols-4">
            <Field label="Tribune" value={ticket.zone?.name} />
            <Field label="Portail" value={ticket.gate} />
            <Field label="Place" value={seatNo} />
            <Field label="Titulaire" value={holder} />
          </dl>
        </div>
      </div>

      <div className="foil relative flex w-full flex-col items-center justify-center gap-3 p-6 text-navy-950 md:w-72 md:shrink-0">
        <span className="absolute -top-3 left-1/2 hidden size-6 -translate-x-1/2 rounded-full bg-mist md:block" aria-hidden="true" />
        <span className="absolute -bottom-3 left-1/2 hidden size-6 -translate-x-1/2 rounded-full bg-mist md:block" aria-hidden="true" />
        <span className="absolute -left-3 -top-3 size-6 rounded-full bg-mist md:hidden" aria-hidden="true" />
        <span className="absolute -right-3 -top-3 size-6 rounded-full bg-mist md:hidden" aria-hidden="true" />
        <span className="absolute inset-x-6 top-0 border-t-2 border-dashed border-navy-950/35 md:inset-x-auto md:inset-y-6 md:left-0 md:border-l-2 md:border-t-0" aria-hidden="true" />

        {locked ? (
          <>
            <div className="relative size-44 rounded-xl bg-white p-3 shadow-lift">
              <div className="size-full opacity-70"><LockedQr seed={ticket._id} /></div>
              <div className="absolute inset-0 grid place-items-center">
                <span className="wiggle grid size-14 place-items-center rounded-full bg-navy-800 text-gold-300 shadow-lift ring-2 ring-gold-400"><Icon name="lock" size={26} /></span>
              </div>
            </div>
            <p className="text-center font-semibold text-navy-950">Le QR code s'active 4 h avant le coup d'envoi</p>
            <p className="font-display text-3xl font-extrabold leading-none text-navy-900 tnum" aria-live="off"><span key={countdownText(c)} className="tick">{countdownText(c)}</span></p>
            <p className="text-center text-sm font-medium text-navy-800">Disponible le {fmtDateTime(unlockAt)}</p>
          </>
        ) : qr ? (
          <>
            <img src={qr} alt={`QR code d'entrée du billet ${ticketCode(ticket._id)}`} className="pop-in size-48 rounded-xl bg-white p-2.5 shadow-lift" />
            <p className="text-center text-sm font-semibold text-navy-950">Présente ce QR au portail {ticket.gate || "d'entrée"}</p>
          </>
        ) : qrError ? (
          <>
            <p role="alert" className="text-center text-sm font-bold text-red-900">{qrError}</p>
            <button type="button" onClick={onRetry} className="text-sm font-bold text-navy-900 underline underline-offset-2">Réessayer</button>
          </>
        ) : (
          <p className="text-navy-800">{qrLoading ? "Génération du QR code..." : ""}</p>
        )}
        <p className="font-display text-xl font-bold tracking-wider text-navy-900 tnum">{ticketCode(ticket._id)}</p>
      </div>
    </article>
  );
}

/** Compact ticket used in lists. */
export function TicketMini({ ticket }) {
  const unlockAt = qrAvailableAt(ticket.match?.kickoffAt);
  const open = unlockAt.getTime() <= Date.now();
  return (
    <Link
      to={`/tickets/${ticket._id}`}
      className="group flex items-stretch overflow-hidden rounded-xl border border-line bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-gold-400/60 hover:shadow-glow"
    >
      <div className="w-1.5 shrink-0 bg-jade-500 transition-colors group-hover:bg-gold-400" aria-hidden="true" />
      <div className="flex-1 px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <p className="font-display text-2xl font-extrabold leading-none text-white">
            {ticket.zone?.name} <span className="text-muted">{String(ticket.seat || "").split("-").pop()}</span>
          </p>
          <StatusBadge kind="ticket" value={ticket.status} />
        </div>
        <p className="mt-1.5 text-sm text-muted">Portail {ticket.gate || "-"}</p>
        <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-ink">
          <Icon name={open ? "unlock" : "lock"} size={15} />
          {open ? "QR code disponible" : `QR actif le ${fmtDateTime(unlockAt)}`}
        </p>
      </div>
    </Link>
  );
}
