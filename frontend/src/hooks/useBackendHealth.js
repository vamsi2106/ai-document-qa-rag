import { useCallback, useEffect, useState } from "react";
import { checkHealth } from "../api/index.js";

/** Check backend once on mount. Use retry() manually — no background polling. */
export function useBackendHealth() {
  const [online, setOnline] = useState(null);

  const ping = useCallback(async () => {
    try {
      await checkHealth();
      setOnline(true);
    } catch {
      setOnline(false);
    }
  }, []);

  useEffect(() => {
    ping();
  }, [ping]);

  return { online, retry: ping };
}
