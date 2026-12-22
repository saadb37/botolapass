// Original monogram crests: club colours, never club logos.
const norm = (s = "") =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const KNOWN = {
  "raja ca": { short: "RCA", bg: "#0B7A3E", fg: "#FFFFFF", band: "#FFFFFF" },
  "wydad ac": { short: "WAC", bg: "#D71920", fg: "#FFFFFF", band: "#FFFFFF" },
  "as far": { short: "FAR", bg: "#1E5C2E", fg: "#FFFFFF", band: "#C9A227" },
  "far rabat": { short: "FAR", bg: "#1E5C2E", fg: "#FFFFFF", band: "#C9A227" },
  "rs berkane": { short: "RSB", bg: "#F28C00", fg: "#FFFFFF", band: "#111111" },
  "fus rabat": { short: "FUS", bg: "#111111", fg: "#FFD400", band: "#FFD400" },
  "mas fes": { short: "MAS", bg: "#F2C500", fg: "#111111", band: "#111111" },
  "hassania agadir": { short: "HUSA", bg: "#0A63B5", fg: "#FFFFFF", band: "#FFFFFF" },
  husa: { short: "HUSA", bg: "#0A63B5", fg: "#FFFFFF", band: "#FFFFFF" },
  "oc safi": { short: "OCS", bg: "#1A1A1A", fg: "#FFFFFF", band: "#E5E5E5" },
};

function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

function shortOf(name) {
  const words = norm(name)
    .split(/[\s'-]+/)
    .filter((w) => w && !["de", "du", "el", "al", "ac", "ca", "sc"].includes(w));
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words
    .slice(0, 3)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export function teamInfo(name = "") {
  const known = KNOWN[norm(name)];
  if (known) return known;
  const hue = hash(norm(name)) % 360;
  return {
    short: shortOf(name) || "?",
    bg: `hsl(${hue} 52% 32%)`,
    fg: "#FFFFFF",
    band: `hsl(${(hue + 40) % 360} 70% 70%)`,
  };
}
