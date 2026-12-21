import { createContext, useContext } from "react";

/** Which back-office we are in: the federation ("admin") or a club account ("club"). Both share the same API shape. */
export const SpaceContext = createContext({ base: "/admin", isClub: false });
export const useSpace = () => useContext(SpaceContext);
