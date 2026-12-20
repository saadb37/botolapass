import { useCallback, useMemo, useRef, useState } from "react";
import { ToastContext } from "../lib/toastContext";
import Icon from "./Icon";

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id) => setItems((list) => list.filter((t) => t.id !== id)), []);

  const push = useCallback(
    (tone, message) => {
      const id = nextId.current++;
      setItems((list) => [...list, { id, tone, message }]);
      setTimeout(() => dismiss(id), 4500);
    },
    [dismiss]
  );

  const api = useMemo(
    () => ({ success: (m) => push("success", m), error: (m) => push("error", m) }),
    [push]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className="no-print pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6"
        role="status"
        aria-live="polite"
      >
        {items.map((t) => (
          <div
            key={t.id}
            className={`pop-in pointer-events-auto flex max-w-md items-start gap-3 rounded-sm px-4 py-3 text-sm font-medium shadow-lift ${
              t.tone === "success" ? "bg-atlas-900 text-white" : "bg-flag-600 text-white"
            }`}
          >
            <Icon name={t.tone === "success" ? "check" : "alert"} size={18} className="mt-0.5 shrink-0" />
            <span>{t.message}</span>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="on-dark -m-1 ml-2 rounded-sm p-1 opacity-80 hover:opacity-100"
              aria-label="Fermer la notification"
            >
              <Icon name="x" size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
