import { useEffect, useState } from 'react';

/** Pagina corrente sempre valida anche quando l'elenco cambia (es. cambia il raggio) */
export function usePager(total: number) {
  const [page, setPage] = useState(0);
  useEffect(() => {
    setPage((p) => Math.max(0, Math.min(p, total - 1)));
  }, [total]);
  const safe = Math.max(0, Math.min(page, total - 1));
  return [safe, (p: number) => setPage(Math.max(0, Math.min(p, total - 1)))] as const;
}
