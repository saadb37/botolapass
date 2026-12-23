import { createContext, useContext } from "react";
import raja from "../assets/teams/raja.png";
import wydad from "../assets/teams/wydad.png";
import far from "../assets/teams/far.png";
import fus from "../assets/teams/fus.png";
import berkane from "../assets/teams/berkane.png";
import irt from "../assets/teams/irt.png";
import ocs from "../assets/teams/ocs.png";
import mas from "../assets/teams/mas.png";
import husa from "../assets/teams/husa.png";
import mat from "../assets/teams/mat.png";

/** Map of normalized club name -> logo URL, filled once from GET /clubs. */
export const ClubLogosContext = createContext({ logos: {}, reload: () => {} });
export const useClubLogos = () => useContext(ClubLogosContext);

export const normName = (s = "") =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** Official crests bundled into the client build, so real logos always render
 *  even when the database has not been seeded (or still holds older records).
 *  A logo saved in the database takes precedence over these defaults. */
export const BUILTIN_LOGOS = {
  "raja ca": raja,
  "raja casablanca": raja,
  "wydad ac": wydad,
  "wydad casablanca": wydad,
  "as far": far,
  "far rabat": far,
  "fus rabat": fus,
  "rs berkane": berkane,
  "ir tanger": irt,
  "oc safi": ocs,
  "mas fes": mas,
  "hassania agadir": husa,
  husa,
  "moghreb tetouan": mat,
  "mat tetouan": mat,
};
