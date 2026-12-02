import { useState } from 'react';

/** Pagina corrente sempre valida anche quando l'elenco cambia (es. cambia il raggio) */
export function usePager(total: number) {
  const [page, setPage] = useState(0);
  const clamp = (p: number) => Math.max(0, Math.min(p, total - 1));
  return [clamp(page), (p: number) => setPage(clamp(p))] as const;
}
