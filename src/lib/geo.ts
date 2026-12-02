export type Coords = { lat: number; lng: number };

// Centro della modalità demo: Piazza Venezia, Roma
export const ROME_DEMO_CENTER: Coords = { lat: 41.8964, lng: 12.4823 };

// Distanza in linea d'aria (formula dell'emisenoverso), in km
export function distanceKm(a: Coords, b: Coords): number {
  const r = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * r * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

// «1,5 km» oppure «800 m», con la virgola italiana
export function formatDistance(km: number): string {
  if (km < 1) return `${Math.max(50, Math.round((km * 1000) / 50) * 50)} m`;
  return `${km.toFixed(1).replace('.', ',')} km`;
}
