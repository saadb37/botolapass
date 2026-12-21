import { createContext, useContext } from "react";

/** Map of normalized club name -> logo URL, filled once from GET /clubs. */
export const ClubLogosContext = createContext({ logos: {}, reload: () => {} });
export const useClubLogos = () => useContext(ClubLogosContext);

export const normName = (s = "") =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
