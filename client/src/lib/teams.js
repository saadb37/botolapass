// Club identities: real crests (512px transparent PNG, stored in public/teams)
// with club colours as an offline fallback. Logo sources: football-logos.cc and
// footylogos.com — crests remain the property of their respective clubs.
const norm = (s = "") =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const logo = (file) => `${import.meta.env.BASE_URL}teams/${file}`;

const KNOWN = {
  "raja ca": { short: "RCA", bg: "#0B7A3E", fg: "#FFFFFF", band: "#FFFFFF", logo: logo("raja-ca.png") },
  "wydad ac": { short: "WAC", bg: "#D71920", fg: "#FFFFFF", band: "#FFFFFF", logo: logo("wydad-ac.png") },
  "as far": { short: "FAR", bg: "#1E5C2E", fg: "#FFFFFF", band: "#C9A227", logo: logo("as-far.png") },
  "far rabat": { short: "FAR", bg: "#1E5C2E", fg: "#FFFFFF", band: "#C9A227", logo: logo("as-far.png") },
  "rs berkane": { short: "RSB", bg: "#F28C00", fg: "#FFFFFF", band: "#111111", logo: logo("rs-berkane.png") },
  "fus rabat": { short: "FUS", bg: "#111111", fg: "#FFD400", band: "#FFD400", logo: logo("fus-rabat.png") },
  "mas fes": { short: "MAS", bg: "#F2C500", fg: "#111111", band: "#111111", logo: logo("mas-fes.png") },
  "hassania agadir": { short: "HUSA", bg: "#0A63B5", fg: "#FFFFFF", band: "#FFFFFF", logo: logo("hassania-agadir.png") },
  husa: { short: "HUSA", bg: "#0A63B5", fg: "#FFFFFF", band: "#FFFFFF", logo: logo("hassania-agadir.png") },
  "oc safi": { short: "OCS", bg: "#1A1A1A", fg: "#FFFFFF", band: "#E5E5E5", logo: logo("oc-safi.png") },
  "ir tanger": { short: "IRT", bg: "#0B3F6E", fg: "#FFFFFF", band: "#F51B1B", logo: logo("ir-tanger.png") },
  "moghreb tetouan": { short: "MAT", bg: "#0B3F6E", fg: "#FFFFFF", band: "#F51B1B", logo: logo("moghreb-tetouan.png") },
  "difaâ el jadidi": { short: "DHJ", bg: "#0B3F6E", fg: "#FFFFFF", band: "#F51B1B", logo: logo("dh-jadida.png") },
  "olympique dcheira": { short: "ODC", bg: "#1E7A3C", fg: "#FFFFFF", band: "#FFFFFF", logo: logo("olympique-dcheira.png") },
  "renaissance zemamra": { short: "RZ", bg: "#1E5C8A", fg: "#FFFFFF", band: "#FFFFFF", logo: logo("rca-zemamra.png") },
  "rca zemamra": { short: "RZ", bg: "#1E5C8A", fg: "#FFFFFF", band: "#FFFFFF", logo: logo("rca-zemamra.png") },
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
