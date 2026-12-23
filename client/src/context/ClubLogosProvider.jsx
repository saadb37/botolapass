import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../api/client";
import { BUILTIN_LOGOS, ClubLogosContext, normName } from "../lib/clubLogos";

export default function ClubLogosProvider({ children }) {
  const [logos, setLogos] = useState(BUILTIN_LOGOS);

  const reload = useCallback(() => {
    api
      .get("/clubs")
      .then((res) => {
        const map = { ...BUILTIN_LOGOS };
        for (const c of res.data.data) if (c.logo) map[normName(c.name)] = c.logo;
        setLogos(map);
      })
      .catch(() => {}); // keep the built-in official crests
  }, []);

  useEffect(reload, [reload]);
  const value = useMemo(() => ({ logos, reload }), [logos, reload]);
  return <ClubLogosContext.Provider value={value}>{children}</ClubLogosContext.Provider>;
}
