// Rysuje ikonę aplikacji do public/: ludzik z „Wyciskania nad głowę” (poza z src/ludziki.ts, grubsza i szersza,
// żeby była czytelna w małym rozmiarze).
// Użycie z folderu projektu: node narzedzia/ikona.mjs
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const TLO = [0x0e, 0x0e, 0x10];
const TEKST = [0xf4, 0xf4, 0xf5];
const AKCENT = [0xff, 0x6b, 0x2c];
const GRUBOSC = 9;
// Android przycina ikonę do koła o średnicy 80%, więc rysunek musi się w nim zmieścić.
const SKALA = 2.1 / 512;
const SRODEK = [100, 104];

const strona = (z) => [
  [100, 76, 100 + z * 22, 56],
  [100 + z * 22, 56, 100 + z * 26, 30],
  [100, 114, 100 + z * 10.5, 147],
  [100 + z * 10.5, 147, 100 + z * 12, 181],
  [100 + z * 12, 181, 100 + z * 20, 181],
];
const CIALO = [[100, 76, 100, 114], ...strona(1), ...strona(-1)];
const HANTLE = [1, -1].map((z) => [100 + z * 26 - 6, 30, 100 + z * 26 + 6, 30]);

function odOdcinka(x, y, [x1, y1, x2, y2]) {
  const [dx, dy] = [x2 - x1, y2 - y1];
  const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - x1 - t * dx, y - y1 - t * dy);
}

function piksel(px, py, rozmiar) {
  const s = SKALA * rozmiar;
  const x = (px + 0.5 - rozmiar / 2) / s + SRODEK[0];
  const y = (py + 0.5 - rozmiar / 2) / s + SRODEK[1];
  // Pokrycie piksela z odległości od krawędzi daje gładkie brzegi.
  const krycie = (odleglosc) => Math.max(0, Math.min(1, 0.5 - odleglosc * s));
  const cialo = Math.min(
    ...CIALO.map((o) => odOdcinka(x, y, o) - GRUBOSC / 2),
    Math.hypot(x - 100, y - 44) - 12,
  );
  const hantle = Math.min(...HANTLE.map((o) => odOdcinka(x, y, o) - 8));
  const zmieszaj = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  return zmieszaj(zmieszaj(TLO, TEKST, krycie(cialo)), AKCENT, krycie(hantle)).map(Math.round);
}

function blok(typ, dane) {
  const tresc = Buffer.concat([Buffer.from(typ), dane]);
  const wynik = Buffer.alloc(tresc.length + 8);
  wynik.writeUInt32BE(dane.length, 0);
  tresc.copy(wynik, 4);
  wynik.writeUInt32BE(crc32(tresc), tresc.length + 4);
  return wynik;
}

function png(rozmiar) {
  const wiersze = [];
  for (let y = 0; y < rozmiar; y++) {
    wiersze.push(0);
    for (let x = 0; x < rozmiar; x++) wiersze.push(...piksel(x, y, rozmiar));
  }
  const naglowek = Buffer.alloc(13);
  naglowek.writeUInt32BE(rozmiar, 0);
  naglowek.writeUInt32BE(rozmiar, 4);
  naglowek.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    blok('IHDR', naglowek),
    blok('IDAT', deflateSync(Buffer.from(wiersze), { level: 9 })),
    blok('IEND', Buffer.alloc(0)),
  ]);
}

for (const rozmiar of [192, 512]) writeFileSync(`public/ikona-${rozmiar}.png`, png(rozmiar));
