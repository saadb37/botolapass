import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../api/client";
import { ClubLogosContext, normName } from "../lib/clubLogos";

export default function ClubLogosProvider({ children }) {
  const [logos, setLogos] = useState({});

  const reload = useCallback(() => {
    api
      .get("/clubs")
      .then((res) => {
        const map = {};
        for (const c of res.data.data) if (c.logo) map[normName(c.name)] = c.logo;
        setLogos(map);
      })
      .catch(() => {}); // crests fall back to monograms
  }, []);

  useEffect(reload, [reload]);
  const value = useMemo(() => ({ logos, reload }), [logos, reload]);
  return <ClubLogosContext.Provider value={value}>{children}</ClubLogosContext.Provider>;
}
