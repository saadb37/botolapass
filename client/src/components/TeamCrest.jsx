import { useId, useState } from "react";
import { teamInfo } from "../lib/teams";

const SHIELD = "M20 1.5 37.5 7v15.5c0 11-7.8 19-17.5 22C10.3 41.500 2.500 33.500 2.500 22.500V7z";

export default function TeamCrest({ name, size = 40, className, style }) {
  const t = teamInfo(name);
  const [missing, setMissing] = useState(null);
  const uid = useId();
  const id = `crest-${uid.replace(/:/g, "")}`;

  if (t.logo && missing !== t.logo) {
    return (
      <img
        src={t.logo}
        alt={`Blason de ${name}`}
        width={size}
        height={size}
        style={{ width: size, height: size, objectFit: "contain", ...style }}
        className={className}
        loading="lazy"
        onError={() => setMissing(t.logo)}
      />
    );
  }

  const fs = t.short.length >= 4 ? 11 : t.short.length === 3 ? 13.5 : 17;
  return (
    <svg
      width={size}
      height={size * 1.15}
      viewBox="0 0 40 46"
      role="img"
      aria-label={`Blason de ${name}`}
      className={className}
      style={style}
    >
      <defs>
        <clipPath id={id}>
          <path d={SHIELD} />
        </clipPath>
      </defs>
      <path d={SHIELD} fill={t.bg} />
      <g clipPath={`url(#${id})`}>
        <path d="M0 31 40 13v7L0 38z" fill={t.band} opacity="0.9" />
      </g>
      <path d={SHIELD} fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="1.4" />
      <text
        x="20"
        y="24.5"
        textAnchor="middle"
        fontFamily="'Big Shoulders Display Variable', sans-serif"
        fontWeight="900"
        fontSize={fs}
        fill={t.fg}
        stroke={t.bg}
        strokeWidth="2.2"
        paintOrder="stroke"
      >
        {t.short}
      </text>
    </svg>
  );
}
