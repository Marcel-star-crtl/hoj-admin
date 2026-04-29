import { useState, useCallback } from "react";

let id = 0;

export const useToast = () => {
  const [toasts, setToasts] = useState([]);

  const add = useCallback((message, type = "info") => {
    const key = ++id;
    setToasts((t) => [...t, { key, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.key !== key)), 3500);
  }, []);

  const success = useCallback((m) => add(m, "success"), [add]);
  const error   = useCallback((m) => add(m, "error"),   [add]);
  const info    = useCallback((m) => add(m, "info"),     [add]);

  return { toasts, success, error, info };
};
