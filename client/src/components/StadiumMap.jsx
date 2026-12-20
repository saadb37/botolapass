import { useId } from "react";
import { fmtMAD } from "../lib/format";

/** "Tribune Nord" -> "nord". The three sellable slots of the map. */
export const zoneSlot = (name = "") =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/^tribune\s+|^virage\s+/, "")
    .trim();

/* Geometry of the bowl: Nord and Sud are the ends, Centrale runs along both touchlines. */
const SHAPES = {
  nord: [{ x: 26, y: 70, w: 92, h: 300, rx: 46, label: [72, 222], gate: [72, 56] }],
  sud: [{ x: 522, y: 70, w: 92, h: 300, rx: 46, label: [568, 222], gate: [568, 56] }],
  centrale: [
    { x: 134, y: 28, w: 372, h: 78, rx: 18, label: [320, 74], gate: [320, 14] },
    { x: 134, y: 334, w: 372, h: 78, rx: 18, label: [320, 380], gate: [320, 426] },
  ],
};

function state(zone, selected) {
  if (zone.remaining <= 0) return "sold";
  if (selected) return "selected";
  if (zone.remaining / zone.capacity < 0.12) return "low";
  return "open";
}

const FILL = { open: "#1d7554", low: "#ffc933", selected: "#c8102e", sold: "#c9d3ce" };
const TEXT = { open: "#fff", low: "#10231b", selected: "#fff", sold: "#566860" };

export default function StadiumMap({ zones, selectedId, onSelect }) {
  const rows = useId().replace(/:/g, "");
  const bySlot = Object.fromEntries(zones.map((z) => [zoneSlot(z.name), z]));
  const hasUnmapped = zones.some((z) => !SHAPES[zoneSlot(z.name)]);

  return (
    <figure>
      <svg viewBox="0 0 640 440" className="w-full" role="group" aria-label="Plan du stade. Chaque tribune est un bouton.">
        <defs>
          <pattern id={rows} width="8" height="7" patternUnits="userSpaceOnUse">
            <path d="M0 3.5h8" stroke="#fff" strokeOpacity=".22" strokeWidth="1.2" />
          </pattern>
        </defs>

        <rect x="8" y="8" width="624" height="424" rx="64" fill="#e4ece7" />

        {/* pitch */}
        <rect x="140" y="116" width="360" height="208" rx="6" fill="#2f8a5b" />
        <g fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="2">
          <rect x="148" y="124" width="344" height="192" />
          <path d="M320 124v192" />
          <circle cx="320" cy="220" r="26" />
          <rect x="148" y="170" width="46" height="100" />
          <rect x="446" y="170" width="46" height="100" />
          <rect x="148" y="194" width="16" height="52" />
          <rect x="476" y="194" width="16" height="52" />
        </g>
        <circle cx="320" cy="220" r="2.5" fill="#fff" />

        {Object.entries(SHAPES).map(([slot, parts]) => {
          const zone = bySlot[slot];
          return parts.map((p, i) => {
            if (!zone) {
              return <rect key={`${slot}${i}`} x={p.x} y={p.y} width={p.w} height={p.h} rx={p.rx} fill="#d3dcd7" />;
            }
            const selected = selectedId === zone._id;
            const st = state(zone, selected);
            const disabled = st === "sold";
            const vertical = p.h > p.w;
            return (
              <g
                key={`${slot}${i}`}
                className="zone"
                role="button"
                tabIndex={disabled ? -1 : 0}
                aria-pressed={selected}
                aria-disabled={disabled}
                aria-label={`Tribune ${zone.name}, ${fmtMAD(zone.priceMAD)}, ${disabled ? "complet" : `${zone.remaining} places restantes`}`}
                onClick={() => !disabled && onSelect(zone)}
                onKeyDown={(e) => {
                  if ((e.key === "Enter" || e.key === " ") && !disabled) {
                    e.preventDefault();
                    onSelect(zone);
                  }
                }}
              >
                <rect className="zone-shape" x={p.x} y={p.y} width={p.w} height={p.h} rx={p.rx} fill={FILL[st]} stroke={selected ? "#7a0a1c" : "none"} strokeWidth="3" />
                {st !== "sold" && <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={p.rx} fill={`url(#${rows})`} pointerEvents="none" />}
                <g transform={`translate(${p.label[0]} ${p.label[1]})`} fill={TEXT[st]} textAnchor="middle" pointerEvents="none">
                  {vertical ? (
                    <g transform="rotate(-90)">
                      <text y="-4" fontFamily="'Big Shoulders Display Variable'" fontWeight="800" fontSize="30">{zone.name}</text>
                      <text y="22" fontSize="15" fontWeight="600">{disabled ? "Complet" : fmtMAD(zone.priceMAD)}</text>
                    </g>
                  ) : (
                    <>
                      <text y="-4" fontFamily="'Big Shoulders Display Variable'" fontWeight="800" fontSize="30">{zone.name}</text>
                      <text y="20" fontSize="15" fontWeight="600">{disabled ? "Complet" : fmtMAD(zone.priceMAD)}</text>
                    </>
                  )}
                </g>
                {zone.gate && (
                  <g transform={`translate(${p.gate[0]} ${p.gate[1]})`} pointerEvents="none">
                    <rect x="-18" y="-10" width="36" height="20" rx="3" fill="#10231b" />
                    <text y="5" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">{zone.gate}</text>
                  </g>
                )}
              </g>
            );
          });
        })}
      </svg>

      <figcaption className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
        {[["#1d7554", "Disponible"], ["#ffc933", "Dernières places"], ["#c8102e", "Ta sélection"], ["#c9d3ce", "Complet"]].map(([c, l]) => (
          <span key={l} className="inline-flex items-center gap-2">
            <span className="size-3 rounded-[2px]" style={{ background: c }} aria-hidden="true" />
            {l}
          </span>
        ))}
        <span className="inline-flex items-center gap-2">
          <span className="grid h-4 w-7 place-items-center rounded-[2px] bg-ink text-[9px] font-bold text-white" aria-hidden="true">N1</span>
          Portail d'entrée
        </span>
        {hasUnmapped && <span>Les autres zones se choisissent dans la liste.</span>}
      </figcaption>
    </figure>
  );
}
