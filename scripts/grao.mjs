// Faz static/grao.png: o grão do papel que aparece por cima dos tons a lápis (pontos brancos semitransparentes, repetível).
// Uso: node scripts/grao.mjs
import { deflateSync, crc32 } from "node:zlib";
import { writeFileSync } from "node:fs";
const N = 256;
let s = 7;
const acaso = () => ((s = (s * 48271) % 2147483647) / 2147483647);
const r = Array.from({ length: N * N }, acaso), em = (x, y) => r[((y + N) % N) * N + ((x + N) % N)];
const linhas = [];
for (let y = 0; y < N; y++) {
  const l = Buffer.alloc(1 + N / 2);
  for (let x = 0; x < N; x++) {
    const v = em(x, y) * 0.5 + (em(x + 1, y) + em(x - 1, y) + em(x, y + 1) + em(x, y - 1)) * 0.125;
    const n = Math.max(0, Math.min(7, Math.floor((v - 0.38) * 16)));
    l[1 + (x >> 1)] |= x % 2 ? n : n << 4;
  }
  linhas.push(l);
}
const bloco = (t, d) => { const c = Buffer.concat([Buffer.from(t), d]), b = Buffer.alloc(c.length + 8); b.writeUInt32BE(d.length); c.copy(b, 4); b.writeUInt32BE(crc32(c), c.length + 4); return b; };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(N); ihdr.writeUInt32BE(N, 4); ihdr[8] = 4; ihdr[9] = 3;
writeFileSync(new URL("../static/grao.png", import.meta.url), Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), bloco("IHDR", ihdr), bloco("PLTE", Buffer.alloc(24, 255)), bloco("tRNS", Buffer.from([0, 14, 28, 44, 60, 78, 96, 115])), bloco("IDAT", deflateSync(Buffer.concat(linhas), { level: 9 })), bloco("IEND", Buffer.alloc(0))]));
