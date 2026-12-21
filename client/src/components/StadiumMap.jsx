import { useId } from "react";
import { fmtMAD } from "../lib/format";
import { cx } from "../lib/cx";

const ORDER = { nord: 0, centrale: 1, sud: 2 };
const order = (slot, i) => (ORDER[slot] ?? 0) + i * 0.6;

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

const FILL = { open: "#1b7f54", low: "#f59e0b", selected: "#e4b952", sold: "#2a394a" };
const TEXT = { open: "#fff", low: "#1b1100", selected: "#101a24", sold: "#7d8fa3" };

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

        <rect x="8" y="8" width="624" height="424" rx="64" fill="#0d1823" stroke="#e4b952" strokeOpacity=".22" />
        <rect x="20" y="20" width="600" height="400" rx="54" fill="none" stroke="#fff" strokeOpacity=".05" strokeDasharray="2 7" />

        {/* pitch */}
        <rect x="140" y="116" width="360" height="208" rx="6" fill="#145a3d" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={148 + i * 43} y="124" width="21.5" height="192" fill="#fff" fillOpacity=".035" />)}
        <g fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="2">
          <rect className="draw" pathLength="1" style={{ "--dl": ".1s" }} x="148" y="124" width="344" height="192" />
          <path className="draw" pathLength="1" style={{ "--dl": ".5s" }} d="M320 124v192" />
          <circle className="draw" pathLength="1" style={{ "--dl": ".7s" }} cx="320" cy="220" r="26" />
          <rect className="draw" pathLength="1" style={{ "--dl": ".9s" }} x="148" y="170" width="46" height="100" />
          <rect className="draw" pathLength="1" style={{ "--dl": ".9s" }} x="446" y="170" width="46" height="100" />
          <rect className="draw" pathLength="1" style={{ "--dl": "1.1s" }} x="148" y="194" width="16" height="52" />
          <rect className="draw" pathLength="1" style={{ "--dl": "1.1s" }} x="476" y="194" width="16" height="52" />
        </g>
        <circle cx="320" cy="220" r="2.5" fill="#fff" />

        {Object.entries(SHAPES).map(([slot, parts]) => {
          const zone = bySlot[slot];
          return parts.map((p, i) => {
            if (!zone) {
              return <rect key={`${slot}${i}`} x={p.x} y={p.y} width={p.w} height={p.h} rx={p.rx} fill="#1a2837" />;
            }
            const selected = selectedId === zone._id;
            const st = state(zone, selected);
            const disabled = st === "sold";
            const vertical = p.h > p.w;
            return (
              <g
                key={`${slot}${i}`}
                className={cx("zone zone-in", selected && "zone-selected", st === "low" && "zone-low")}
                style={{ "--dl": `${0.2 + order(slot, i) * 0.16}s` }}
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
                <rect className="zone-shape" x={p.x} y={p.y} width={p.w} height={p.h} rx={p.rx} fill={FILL[st]} stroke={selected ? "#fff6d8" : "none"} strokeWidth="3" />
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
                    <rect x="-18" y="-10" width="36" height="20" rx="4" fill="#070e15" stroke="#e4b952" strokeOpacity=".6" />
                    <text y="5" textAnchor="middle" fontSize="12" fontWeight="700" fill="#f0d189">{zone.gate}</text>
                  </g>
                )}
              </g>
            );
          });
        })}
      </svg>

      <figcaption className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
        {[["#1b7f54", "Disponible"], ["#f59e0b", "Dernières places"], ["#e4b952", "Ta sélection"], ["#2a394a", "Complet"]].map(([c, l]) => (
          <span key={l} className="inline-flex items-center gap-2">
            <span className="size-3 rounded-[2px]" style={{ background: c }} aria-hidden="true" />
            {l}
          </span>
        ))}
        <span className="inline-flex items-center gap-2">
          <span className="grid h-4 w-7 place-items-center rounded-[2px] border border-gold-400/50 bg-navy-950 text-[9px] font-bold text-gold-300" aria-hidden="true">N1</span>
          Portail d'entrée
        </span>
        {hasUnmapped && <span>Les autres zones se choisissent dans la liste.</span>}
      </figcaption>
    </figure>
  );
}
