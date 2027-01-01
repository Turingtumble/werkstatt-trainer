// node hoennelab/pruefe-code.mjs : Jeder Code führt genau zu seinen Themen, jeder einzelne Tippfehler und jeder Zahlendreher fällt auf.
import { readFileSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url'; import vm from 'node:vm';
const H = dirname(fileURLToPath(import.meta.url)), c = vm.createContext({}); c.window = c; for (const f of ['katalog.js', 'code.js']) vm.runInContext(readFileSync(join(H, f), 'utf8'), c);
const { SPIELCODE: P, KATALOG: K } = c; let codes = 0, fehler = 0, falsch = 0; const ok = (b, t) => { if (!b) { fehler++; if (fehler < 9) console.log('FEHLER', t) } };
for (const w of ['S', 'W']) {
  const n = K[w].themen.map(t => t.n); ok(new Set(n).size === n.length, 'Nummer doppelt'); ok(new Set(K[w].themen.map(t => t.i)).size === n.length, 'Kennung doppelt');
  const da = new Set(K[w].themen.map(t => t.i)); for (const t of K[w].themen) { ok([0, 1, 2].includes(t.h) && !t.h === !t.v, 'Vorwissen unklar: ' + t.i); for (const v of t.v || []) ok(da.has(v), t.i + ' setzt Unbekanntes voraus: ' + v) }
  const listen = [...n.map(x => [x]), ...Array.from({ length: 300 }, (_, i) => Array.from({ length: 2 + i % 7 }, (_, j) => n[(i * 37 + j * 53) % n.length]))];
  for (const l of listen) {
    const k = P.mache(w, l), r = P.lies(P.zeige(k).toLowerCase()); codes++; ok(!r.fehler && r.welt === w && r.themen.map(t => t.n).join() === l.join(), k);
    for (let i = 0; i < k.length; i++) { for (const z of i ? P.Z : 'SW') if (z !== k[i]) { falsch++; ok(P.lies(k.slice(0, i) + z + k.slice(i + 1)).fehler, k + ' Stelle ' + i) } if (i > 1 && k[i] !== k[i - 1]) { falsch++; ok(P.lies(k.slice(0, i - 1) + k[i] + k[i - 1] + k.slice(i + 1)).fehler, k + ' Dreher ' + i) } }
  }
}
console.log(codes, 'Codes,', falsch, 'Tippfehler geprüft,', fehler, 'Fehler'); process.exit(fehler ? 1 : 0);
