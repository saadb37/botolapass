import { useEffect, useMemo, useState } from "react";
import api from "../../api/client";
import TeamCrest from "../../components/TeamCrest";
import Icon from "../../components/Icon";
import { TicketMini } from "../../components/TicketPass";
import { Button, EmptyState, ErrorNote, Skeleton, Tabs } from "../../components/ui";
import { errMsg } from "../../lib/api";
import { fmtDayLong, fmtTime } from "../../lib/format";

export default function MyTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("upcoming");

  useEffect(() => {
    document.title = "Mes billets, BotolaPass";
    api
      .get("/tickets/my")
      .then((res) => setTickets(res.data.data))
      .catch((e) => setError(errMsg(e, "Impossible de charger tes billets.")))
      .finally(() => setLoading(false));
  }, []);

  const groups = useMemo(() => {
    const map = new Map();
    for (const t of tickets) {
      const key = String(t.match?._id);
      if (!map.has(key)) map.set(key, { match: t.match, tickets: [] });
      map.get(key).tickets.push(t);
    }
    const now = Date.now();
    const all = [...map.values()];
    return {
      upcoming: all.filter((g) => new Date(g.match.kickoffAt) > now).sort((a, b) => new Date(a.match.kickoffAt) - new Date(b.match.kickoffAt)),
      past: all.filter((g) => new Date(g.match.kickoffAt) <= now).sort((a, b) => new Date(b.match.kickoffAt) - new Date(a.match.kickoffAt)),
    };
  }, [tickets]);

  const list = groups[tab];

  return (
    <>
      <section className="on-dark zellige bg-atlas-800 text-white">
        <div className="mx-auto max-w-5xl px-4 pb-8 pt-12 sm:px-6">
          <h1 className="font-display text-6xl font-black uppercase leading-[0.9] sm:text-7xl">Mes billets</h1>
          <p className="mt-3 text-lg text-white/85">Chaque QR code s'active 4 h avant le coup d'envoi.</p>
        </div>
        <div className="scarf" aria-hidden="true" />
      </section>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <Tabs
          label="Billets"
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "upcoming", label: "À venir", count: groups.upcoming.length },
            { value: "past", label: "Passés", count: groups.past.length },
          ]}
        />

        <div className="mt-8 space-y-10">
          {loading && (<><Skeleton className="h-40 w-full" /><Skeleton className="h-40 w-full" /></>)}
          {error && <ErrorNote>{error}</ErrorNote>}
          {!loading && !error && list.length === 0 && (
            <EmptyState
              icon="ticket"
              title={tab === "upcoming" ? "Aucun billet à venir" : "Aucun match passé"}
              action={tab === "upcoming" && <Button to="/matches">Choisir un match</Button>}
            >
              {tab === "upcoming" ? "Tes prochains billets apparaîtront ici dès ton paiement confirmé." : "Les billets des matchs déjà joués seront conservés ici."}
            </EmptyState>
          )}
          {list.map((g) => (
            <section key={g.match._id} aria-label={`${g.match.homeTeam} contre ${g.match.awayTeam}`}>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b-2 border-atlas-900 pb-3">
                <div className="flex items-center gap-2">
                  <TeamCrest name={g.match.homeTeam} size={34} />
                  <TeamCrest name={g.match.awayTeam} size={34} />
                </div>
                <h2 className="font-display text-4xl font-extrabold leading-none text-atlas-900">{g.match.homeTeam} contre {g.match.awayTeam}</h2>
                <p className="flex items-center gap-2 text-muted sm:ml-auto"><Icon name="calendar" size={16} />{fmtDayLong(g.match.kickoffAt)}, {fmtTime(g.match.kickoffAt)}</p>
              </div>
              <p className="mt-2 flex items-center gap-2 text-muted"><Icon name="pin" size={16} />{g.match.stadium?.name}, {g.match.stadium?.city}</p>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {g.tickets.map((t) => (
                  <li key={t._id}><TicketMini ticket={t} /></li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
