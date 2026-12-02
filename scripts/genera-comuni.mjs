// Genera src/data/comuni.json: i confini dei comuni italiani, semplificati e compatti,
// per riconoscere la città dell'utente DIRETTAMENTE SUL TELEFONO (nessun servizio esterno).
//
// Fonte: ISTAT — Confini delle unità amministrative a fini statistici (versione generalizzata)
//        e Elenco dei comuni italiani. Licenza Creative Commons Attribuzione 4.0 (CC BY 4.0).
//
// Uso: npm run comuni   (richiede connessione internet; scarica circa 11 MB)

import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const YEAR = 2026;
const ZIP_URL = `https://www.istat.it/storage/cartografia/confini_amministrativi/generalizzati/${YEAR}/Limiti0101${YEAR}_g.zip`;
const CSV_URL = 'https://www.istat.it/storage/codici-unita-amministrative/Elenco-comuni-italiani.csv';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'src/data/comuni.json');
const PRECISION = 1000; // coordinate arrotondate a 0,001° (circa 100 m): sufficienti per capire il comune

async function download(url, dest) {
  const res = await fetch(url, { headers: { 'User-Agent': 'InSalute-generatore-dati/1.0' } });
  if (!res.ok) throw new Error(`Download fallito (${res.status}): ${url}`);
  await writeFile(dest, Buffer.from(await res.arrayBuffer()));
}

// Codifica «polyline» (numeri interi a delta in caratteri ASCII): molto compatta
function encodeNumber(n) {
  let v = n < 0 ? ~(n << 1) : n << 1;
  let out = '';
  while (v >= 0x20) {
    out += String.fromCharCode((0x20 | (v & 0x1f)) + 63);
    v >>= 5;
  }
  return out + String.fromCharCode(v + 63);
}
function encodeRing(ring) {
  let plat = 0;
  let plng = 0;
  let s = '';
  for (const [lng, lat] of ring) {
    const la = Math.round(lat * PRECISION);
    const ln = Math.round(lng * PRECISION);
    s += encodeNumber(la - plat) + encodeNumber(ln - plng);
    plat = la;
    plng = ln;
  }
  return s;
}

const work = await mkdtemp(path.join(tmpdir(), 'insalute-comuni-'));
console.log('↓ Confini ISTAT…');
await download(ZIP_URL, path.join(work, 'limiti.zip'));
execFileSync('unzip', ['-q', '-o', 'limiti.zip'], { cwd: work });
const comDir = (await readdir(work)).find((d) => d.startsWith('Com'));
const shp = path.join(work, comDir, `${comDir}_WGS84.shp`);

console.log('↓ Elenco comuni ISTAT…');
await download(CSV_URL, path.join(work, 'elenco.csv'));

console.log('⚙ Semplificazione e conversione in coordinate geografiche…');
const geojsonPath = path.join(work, 'comuni.geojson');
execFileSync(
  'npx',
  ['-y', 'mapshaper', shp, '-simplify', '2%', 'keep-shapes', '-proj', 'wgs84',
    '-filter-fields', 'COMUNE,PRO_COM_T', '-o', 'format=geojson', 'precision=0.001', geojsonPath],
  { stdio: 'inherit' },
);

// Nomi ufficiali e sigle di provincia dall'elenco ISTAT (file in codifica Latin-1, separatore «;»)
const csv = new TextDecoder('latin1').decode(await readFile(path.join(work, 'elenco.csv')));
const rows = csv.split(/\r?\n/).filter(Boolean);
const parseRow = (line) => {
  const out = [];
  let cur = '';
  let quoted = false;
  for (const ch of line) {
    if (ch === '"') quoted = !quoted;
    else if (ch === ';' && !quoted) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out;
};
// L'intestazione contiene a capo dentro le virgolette: la ricostruiamo
let headerLines = 1;
while (parseRow(rows.slice(0, headerLines).join(' ')).length < 15) headerLines++;
const header = parseRow(rows.slice(0, headerLines).join(' '));
const iCode = header.findIndex((h) => h.startsWith('Codice Comune formato alfanumerico'));
const iName = header.findIndex((h) => h.startsWith('Denominazione in italiano'));
const iSigla = header.findIndex((h) => h.startsWith('Sigla automobilistica'));
const info = new Map();
for (const line of rows.slice(headerLines)) {
  const r = parseRow(line);
  if (r[iCode]) info.set(r[iCode].trim(), { name: r[iName].trim(), sigla: r[iSigla].trim() });
}

const geo = JSON.parse(await readFile(geojsonPath, 'utf8'));
const names = [];
const siglas = [];
const boxes = [];
const shapes = [];
let missing = 0;
for (const f of geo.features) {
  const code = f.properties.PRO_COM_T;
  const meta = info.get(code) ?? { name: f.properties.COMUNE, sigla: '' };
  const gm = f.geometry;
  const polys = !gm ? [] : gm.type === 'Polygon' ? [gm.coordinates] : gm.coordinates;
  const rings = polys.flat();
  if (!rings.length) {
    missing++;
    continue;
  }
  let [minLat, minLng, maxLat, maxLng] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const ring of rings)
    for (const [lng, lat] of ring) {
      minLat = Math.min(minLat, lat);
      maxLat = Math.max(maxLat, lat);
      minLng = Math.min(minLng, lng);
      maxLng = Math.max(maxLng, lng);
    }
  names.push(meta.name);
  siglas.push(meta.sigla);
  boxes.push([minLat, minLng, maxLat, maxLng].map((v) => Math.round(v * PRECISION)));
  shapes.push(rings.map(encodeRing));
}

const out = {
  fonte: `ISTAT, Confini delle unità amministrative ${YEAR} (generalizzati) ed Elenco dei comuni italiani — CC BY 4.0`,
  precisione: PRECISION,
  nomi: names,
  sigle: siglas,
  riquadri: boxes,
  forme: shapes,
};
await writeFile(OUT, JSON.stringify(out));
const kb = Math.round(Buffer.byteLength(JSON.stringify(out)) / 1024);
console.log(`✓ ${names.length} comuni scritti in src/data/comuni.json (${kb} KB); senza geometria: ${missing}`);
