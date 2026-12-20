import Card from "../ui/Card";
import { formatPriceDH } from "../../utils/format";

const C = {
  gold300: "var(--color-gold-300)",
  gold500: "var(--color-gold-500)",
  night950: "var(--color-night-950)",
  night800: "var(--color-night-800)",
  night700: "var(--color-night-700)",
  emerald: "var(--color-emerald-500)",
  white: "var(--color-white)",
  muted: "var(--color-muted)",
};

const SHAPES = {
  nord: { x: 60, y: 20, w: 280, h: 72, label: "Tribune Nord" },
  centrale: { x: 60, y: 109, w: 280, h: 72, label: "Tribune Centrale" },
  sud: { x: 60, y: 198, w: 280, h: 72, label: "Tribune Sud" },
};

function shapeFor(zone) {
  const name = String(zone.name || "").toLowerCase();
  if (name.includes("nord")) return SHAPES.nord;
  if (name.includes("central")) return SHAPES.centrale;
  if (name.includes("sud")) return SHAPES.sud;
  return null;
}

export default function StadiumMap({ zones = [], selectedZoneId, onSelect }) {
  const mapped = zones.map((z) => ({ zone: z, shape: shapeFor(z) })).filter((x) => x.shape);
  const extra = zones.filter((z) => !shapeFor(z));

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="font-display font-bold italic text-lg text-white">Plan du stade</h3>
        <p className="text-xs text-muted">Cliquez ou utilisez Entrée sur une zone</p>
      </div>

      <div className="bg-night-900/70 rounded-xl border border-night-700 p-2">
        <svg viewBox="0 0 400 290" className="w-full max-w-lg mx-auto" role="group" aria-label="Plan interactif du stade">
          <defs>
            <linearGradient id="pitchG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={C.emerald} stopOpacity="0.35" />
              <stop offset="100%" stopColor={C.emerald} stopOpacity="0.18" />
            </linearGradient>
          </defs>

          <rect x="35" y="10" width="330" height="270" rx="20" fill={C.night950} stroke={C.night700} />
          <rect x="140" y="110" width="120" height="70" rx="8" fill="url(#pitchG)" stroke={C.emerald} opacity="0.95" />
          <line x1="200" y1="110" x2="200" y2="180" stroke={C.emerald} opacity="0.7" />
          <circle cx="200" cy="145" r="14" fill="none" stroke={C.emerald} opacity="0.7" />
          <circle cx="200" cy="145" r="2" fill={C.gold500} />

          {mapped.map(({ zone, shape }) => {
            const selected = selectedZoneId === zone._id;
            const soldOut = (zone.remaining ?? 0) <= 0;
            return (
              <g
                key={zone._id}
                role="button"
                tabIndex={soldOut ? -1 : 0}
                aria-pressed={selected}
                aria-label={`${shape.label}, ${formatPriceDH(zone.priceMAD)}, ${zone.remaining} places restantes`}
                onClick={() => !soldOut && onSelect(zone)}
                onKeyDown={(e) => { if (!soldOut && (e.key === "Enter" || e.key === " ")) onSelect(zone); }}
                className={soldOut ? "cursor-not-allowed" : "cursor-pointer"}
              >
                <title>{`${zone.name} — ${formatPriceDH(zone.priceMAD)} — ${soldOut ? "Complet" : `${zone.remaining} places`}`}</title>
                <rect
                  x={shape.x}
                  y={shape.y}
                  width={shape.w}
                  height={shape.h}
                  rx="12"
                  fill={soldOut ? C.night800 : selected ? C.gold500 : C.night800}
                  stroke={soldOut ? C.night700 : selected ? C.gold300 : C.emerald}
                  strokeWidth={selected ? 2.5 : 1.5}
                />
                <text
                  x="200"
                  y={shape.y + 30}
                  textAnchor="middle"
                  fontSize="15"
                  fontWeight="700"
                  fontFamily="Poppins, sans-serif"
                  fontStyle="italic"
                  fill={selected ? C.night950 : soldOut ? C.muted : C.white}
                >
                  {shape.label}
                </text>
                <text
                  x="200"
                  y={shape.y + 52}
                  textAnchor="middle"
                  fontSize="12"
                  fontFamily="Inter, sans-serif"
                  fill={selected ? C.night950 : C.muted}
                >
                  {soldOut ? "Complet" : `${formatPriceDH(zone.priceMAD)} · ${zone.remaining} places`}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {extra.length > 0 && (
        <div className="mt-4">
          <p className="text-xs text-muted mb-2">Autres zones</p>
          <div className="flex flex-wrap gap-2">
            {extra.map((zone) => {
              const soldOut = (zone.remaining ?? 0) <= 0;
              return (
                <button
                  key={zone._id}
                  type="button"
                  disabled={soldOut}
                  onClick={() => onSelect(zone)}
                  className={`px-3 py-2 rounded-lg border text-sm ${selectedZoneId === zone._id ? "border-gold-500 bg-gold-500/10 text-gold-400" : "border-night-700 text-muted hover:text-white"} disabled:opacity-40`}
                >
                  {zone.name} · {formatPriceDH(zone.priceMAD)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Disponible</span>
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-gold-500" /> Sélectionnée</span>
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-night-700" /> Complet</span>
      </div>
    </Card>
  );
}
