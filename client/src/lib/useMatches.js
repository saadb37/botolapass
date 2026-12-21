import { useCallback, useEffect, useState } from "react";
import api from "../api/client";
import { errMsg } from "./api";

/** Upcoming matches, soonest first. */
export function useMatches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    api
      .get("/matches", { params: { upcoming: true } })
      .then((res) => setMatches(res.data.data))
      .catch((e) => setError(errMsg(e, "Impossible de charger les matchs.")))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);
  return { matches, loading, error, reload: load };
}
