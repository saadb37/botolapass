import { createContext, useContext } from "react";

/** Map of normalized club name -> logo URL, filled once from GET /clubs. */
export const ClubLogosContext = createContext({ logos: {}, reload: () => {} });
export const useClubLogos = () => useContext(ClubLogosContext);

export const normName = (s = "") =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** Official crests shipped with the client, so real logos always render even
 *  when the database has not been seeded (or still holds older club records).
 *  A logo saved in the database takes precedence over these defaults. */
export const BUILTIN_LOGOS = {
  "raja ca": "/teams/raja.png",
  "raja casablanca": "/teams/raja.png",
  "wydad ac": "/teams/wydad.png",
  "wydad casablanca": "/teams/wydad.png",
  "as far": "/teams/far.png",
  "far rabat": "/teams/far.png",
  "fus rabat": "/teams/fus.png",
  "rs berkane": "/teams/berkane.png",
  "ir tanger": "/teams/irt.png",
  "oc safi": "/teams/ocs.png",
  "mas fes": "/teams/mas.png",
  "hassania agadir": "/teams/husa.png",
  husa: "/teams/husa.png",
  "moghreb tetouan": "/teams/mat.png",
  "mat tetouan": "/teams/mat.png",
};
