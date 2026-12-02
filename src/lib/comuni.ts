// Riconosce il comune di una posizione usando i confini ufficiali ISTAT inclusi nell'app.
// Tutto avviene sul telefono: la posizione non viene mai inviata a nessuno.
import type { Coords } from './geo';

type ComuniData = {
  precisione: number;
  nomi: string[];
  sigle: string[];
  riquadri: [number, number, number, number][];
  forme: string[][];
};

export type Comune = { nome: string; sigla: string };

let cache: ComuniData | null = null;
function data(): ComuniData {
  // Caricamento pigro: i dati (circa 600 KB) vengono letti solo la prima volta che servono
  if (!cache) cache = require('../data/comuni.json') as ComuniData;
  return cache;
}

function decodeRing(str: string): [number, number][] {
  const pts: [number, number][] = [];
  let i = 0;
  let lat = 0;
  let lng = 0;
  const next = () => {
    let result = 0;
    let shift = 0;
    let b: number;
    do {
      b = str.charCodeAt(i++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    return result & 1 ? ~(result >> 1) : result >> 1;
  };
  while (i < str.length) {
    lat += next();
    lng += next();
    pts.push([lat, lng]);
  }
  return pts;
}

// Regola pari-dispari su tutti gli anelli (gestisce anche le isole e i buchi)
function inside(lat: number, lng: number, rings: string[]): boolean {
  let hit = false;
  for (const enc of rings) {
    const ring = decodeRing(enc);
    for (let a = 0, b = ring.length - 1; a < ring.length; b = a++) {
      const [yi, xi] = ring[a];
      const [yj, xj] = ring[b];
      if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) hit = !hit;
    }
  }
  return hit;
}

export function findComune({ lat, lng }: Coords): Comune | null {
  const d = data();
  const y = lat * d.precisione;
  const x = lng * d.precisione;
  const margin = 2; // tolleranza di circa 200 m per i confini semplificati

  let best: { index: number; dist: number } | null = null;
  for (let i = 0; i < d.riquadri.length; i++) {
    const [minY, minX, maxY, maxX] = d.riquadri[i];
    if (y < minY - margin || y > maxY + margin || x < minX - margin || x > maxX + margin) continue;
    if (inside(y, x, d.forme[i])) return { nome: d.nomi[i], sigla: d.sigle[i] };
    // Riserva: il riquadro più vicino (punti sulla costa o proprio sul confine)
    const cy = (minY + maxY) / 2;
    const cx = (minX + maxX) / 2;
    const dist = (cy - y) ** 2 + (cx - x) ** 2;
    if (!best || dist < best.dist) best = { index: i, dist };
  }
  return best ? { nome: d.nomi[best.index], sigla: d.sigle[best.index] } : null;
}
