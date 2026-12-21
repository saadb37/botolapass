import { useCallback, useEffect, useRef, useState } from "react";
import api from "../api/client";
import { errMsg } from "./api";

/** GET helper: returns { data, meta, loading, error, reload }. `meta` holds page/limit/total when present. */
export function useFetch(url, params, enabled = true) {
  const [state, setState] = useState({ data: null, meta: null, loading: true, error: "" });
  const key = JSON.stringify(params || {});
  const seq = useRef(0);

  const load = useCallback(() => {
    if (!enabled) return;
    const id = ++seq.current;
    setState((s) => ({ ...s, loading: true, error: "" }));
    api
      .get(url, { params: JSON.parse(key) })
      .then((res) => {
        if (id !== seq.current) return;
        const { data, page, limit, total } = res.data;
        setState({ data, meta: total != null ? { page, limit, total } : null, loading: false, error: "" });
      })
      .catch((e) => id === seq.current && setState((s) => ({ ...s, loading: false, error: errMsg(e, "Impossible de charger les données.") })));
  }, [url, key, enabled]);

  useEffect(load, [load]);
  return { ...state, reload: load };
}
