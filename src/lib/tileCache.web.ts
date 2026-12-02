// Nel browser le tessere si caricano direttamente: il browser si identifica già
// correttamente e gestisce da solo la cache.
export function tileUrl(z: number, x: number, y: number) {
  return `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
}

export function getTile(z: number, x: number, y: number): Promise<string | null> {
  return Promise.resolve(tileUrl(z, x, y));
}
