import { useEffect, useState } from 'react';

/** Re-renderiza a cada `intervalMs` para manter tempo e distância atualizados. */
export function useNow(intervalMs: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
