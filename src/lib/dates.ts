// Date in italiano scritte per esteso: più chiare di «12/03» per chi legge con fatica.
const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
const MESI = [
  'gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno',
  'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre',
];

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** 0 → «Oggi, mercoledì 2 dicembre», 1 → «Domani, giovedì 3 dicembre», 4 → «Domenica 6 dicembre» */
export function dayLabel(offset: number, now = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
  const date = `${GIORNI[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]}`;
  if (offset === 0) return `Oggi, ${date}`;
  if (offset === 1) return `Domani, ${date}`;
  return cap(date);
}
