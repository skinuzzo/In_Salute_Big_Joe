// Genera il logo InSalute (SVG) e tutte le icone dell'app (PNG).
// Uso: npm run icone
//
// Concetto del logo: un segnaposto ("vicino a te") che custodisce un cuore
// ("stare bene"). Forme semplici e piene, riconoscibili anche a bassa vista.

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import opentype from 'opentype.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ASSETS = path.join(ROOT, 'assets');
const BRAND = path.join(ASSETS, 'brand');

const C = {
  green: '#173d34',
  cream: '#faf8f2',
  coral: '#ee795d',
};

// Geometria su una tela 1024×1024
const PIN =
  'M512 860 C420 760 262 620 262 440 A250 250 0 1 1 762 440 C762 620 604 760 512 860 Z';
const HEART =
  'M512 560 C470 530 382 470 382 400 C382 355 416 322 458 322 C484 322 503 336 512 356 ' +
  'C521 336 540 322 566 322 C608 322 642 355 642 400 C642 470 554 530 512 560 Z';

const svg = (inner, { bg, radius = 0 } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">` +
  (bg ? `<rect width="1024" height="1024" rx="${radius}" fill="${bg}"/>` : '') +
  inner +
  `</svg>`;

// Ridimensiona attorno al centro (per le aree di sicurezza delle icone Android/splash)
const scaled = (inner, s) =>
  `<g transform="translate(${512 * (1 - s)} ${512 * (1 - s)}) scale(${s})">${inner}</g>`;

// Il cuore è leggermente ingrandito attorno al suo centro (512, 441)
const HEART_G = (fill) =>
  `<g transform="translate(512 441) scale(1.12) translate(-512 -441)"><path d="${HEART}" fill="${fill}"/></g>`;
const mark = (pin = C.cream, heart = C.coral) => `<path d="${PIN}" fill="${pin}"/>` + HEART_G(heart);

// Scritta «InSalute.» convertita in tracciati (Manrope ExtraBold, licenza SIL OFL)
const fontFile = await readFile(
  path.join(ROOT, 'node_modules/@expo-google-fonts/manrope/800ExtraBold/Manrope_800ExtraBold.ttf'),
);
const font = opentype.parse(fontFile.buffer.slice(fontFile.byteOffset, fontFile.byteOffset + fontFile.byteLength));
// Serializzatore con contorni chiusi esplicitamente (Z) per un rendering affidabile
const toD = (cmds) => {
  const n = (v) => Math.round(v * 10) / 10;
  let d = '';
  for (const c of cmds) {
    if (c.type === 'M') d += (d ? 'Z' : '') + `M${n(c.x)} ${n(c.y)}`;
    else if (c.type === 'L') d += `L${n(c.x)} ${n(c.y)}`;
    else if (c.type === 'Q') d += `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`;
    else if (c.type === 'C') d += `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`;
  }
  return d + 'Z';
};
let cursor = 450;
let wordD = '';
for (const ch of 'InSalute') {
  const glyph = font.charToGlyph(ch);
  wordD += toD(glyph.getPath(cursor, 268, 200).commands);
  cursor += (glyph.advanceWidth / font.unitsPerEm) * 200 - 6;
}
const WORDMARK =
  `<path d="${wordD}" fill="${C.green}"/>` +
  `<circle cx="${(cursor + 16).toFixed(1)}" cy="252" r="17" fill="${C.coral}"/>`;
const WORD_WIDTH = Math.ceil(cursor + 70);

// Il segnaposto è leggermente più in basso del centro: lo ricentriamo otticamente
const centered = (inner) => `<g transform="translate(0 -13)">${inner}</g>`;

const files = {
  // Sorgenti vettoriali del marchio
  'brand/insalute-marchio.svg': svg(centered(scaled(mark(), 0.82)), { bg: C.green, radius: 230 }),
  'brand/insalute-marchio-trasparente.svg': svg(centered(mark(C.green, C.coral))),
  'brand/insalute-logo.svg':
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WORD_WIDTH} 400" width="${WORD_WIDTH}" height="400">` +
    `<g transform="scale(0.390625)">` +
    `<rect width="1024" height="1024" rx="230" fill="${C.green}"/>` +
    centered(scaled(mark(), 0.82)) +
    `</g>` +
    WORDMARK +
    `</svg>`,
};

const pngs = [
  // Icona principale (iOS applica da solo gli angoli arrotondati)
  { out: 'icon.png', size: 1024, svg: svg(centered(scaled(mark(), 0.78)), { bg: C.green }) },
  // Android adaptive icon: primo piano entro l'area di sicurezza (~66%)
  { out: 'android-icon-foreground.png', size: 1024, svg: svg(centered(scaled(mark(), 0.6))) },
  { out: 'android-icon-background.png', size: 1024, svg: svg('', { bg: C.green }) },
  { out: 'android-icon-monochrome.png', size: 1024, svg: svg(
      `<mask id="m"><rect width="1024" height="1024" fill="#000"/>` +
        centered(scaled(`<path d="${PIN}" fill="#fff"/>` + HEART_G('#000'), 0.6)) +
        `</mask><rect width="1024" height="1024" fill="#fff" mask="url(#m)"/>`,
    ) },
  // Splash: marchio verde/corallo su sfondo crema (lo sfondo è in app.json)
  { out: 'splash-icon.png', size: 1024, svg: svg(centered(scaled(mark(C.green, C.coral), 0.9))) },
  { out: 'favicon.png', size: 96, svg: svg(centered(scaled(mark(), 0.86)), { bg: C.green, radius: 230 }) },
];

await mkdir(BRAND, { recursive: true });
for (const [name, content] of Object.entries(files)) {
  await writeFile(path.join(ASSETS, name), content);
  console.log('✓', name);
}
for (const { out, size, svg: content } of pngs) {
  await sharp(Buffer.from(content)).resize(size, size).png().toFile(path.join(ASSETS, out));
  console.log('✓', out);
}
// Anteprima del logo completo, utile per il README
await sharp(Buffer.from(files['brand/insalute-logo.svg'])).png().toFile(path.join(BRAND, 'insalute-logo.png'));
console.log('✓ brand/insalute-logo.png');
