// Themenliste für die Spielcodes: liest School Sim (../sek1/studio) und Factory Sim (../factory-sim/pc.html) und schreibt katalog.js.
//   node hoennelab/katalog.mjs            nur die Schule neu lesen, das Werk bleibt, wie es ist
//   node hoennelab/katalog.mjs --werk     auch das Werk, dafür startet kurz ein Browser (Playwright)
// WICHTIG: Jedes Thema behält seine Nummer für immer, denn sie steckt in ausgegebenen Codes. Neues kommt hinten dazu, Verschwundenes bekommt „weg“ und bleibt stehen. katalog.js nie von Hand umnummerieren.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const HIER = dirname(fileURLToPath(import.meta.url)), ZIEL = join(HIER, 'katalog.js');
const lade = (namen, mehr = '') => { const c = vm.createContext({}); c.window = c; for (const n of namen) vm.runInContext(readFileSync(n, 'utf8'), c); return vm.runInContext('({' + mehr + '})', c) };
const alt = existsSync(ZIEL) ? lade([ZIEL], 'K: window.KATALOG').K : { S: { gruppen: [], themen: [] }, W: { gruppen: [], themen: [] } };

// ---------- Vorwissen Schule: worauf ein Thema unmittelbar aufbaut. Von Hand gesetzt (Vorschlag Claude, 1.1.2027), School Sim selbst kennt keine Voraussetzungen. Neue Stufen hier eintragen, sonst bricht das Skript ab.
const BAUT_AUF = { stellenwert: '', malteilen: '', bruchzahl: '', negativ: '', tabelle: '', winkel: '', mittelwert: '', denken: '', bdp: 'bruchzahl stellenwert', brueche: 'bruchzahl malteilen', teilbarkeit: 'malteilen', rational: 'brueche negativ', potenzen: 'stellenwert malteilen', groessen: 'stellenwert', massstab: 'groessen', dreisatz: 'malteilen', prozent: 'bdp', verhaeltnis: 'dreisatz brueche', zinsen: 'prozent', terme: 'negativ', gleichung: 'terme', binome: 'gleichung potenzen', lgs: 'linfkt', quadgleich: 'binome', koordinaten: 'negativ', linfkt: 'koordinaten gleichung', quadfkt: 'linfkt quadgleich', expfkt: 'potenzen zinsen', flaeche: 'groessen', thales: 'winkel', pythagoras: 'flaeche potenzen', strahlensatz: 'verhaeltnis gleichung', kreis: 'flaeche', trigo: 'pythagoras verhaeltnis', quader: 'groessen', prisma: 'quader flaeche', pyramide: 'kreis prisma', kugel: 'pyramide', boxplot: 'mittelwert prozent', laplace: 'bdp', baum: 'laplace brueche', vierfeld: 'laplace prozent', umstellen: 'gleichung', ableitung: 'quadfkt', binomial: 'baum potenzen', vektoren: 'koordinaten lgs' };
const auf = i => { if (!(i in BAUT_AUF)) throw Error('Vorwissen fehlt für Stufe ' + i); return BAUT_AUF[i].split(' ').filter(Boolean) }, tiefe = i => Math.max(0, ...auf(i).map(x => 1 + tiefe(x))), ahnen = i => new Set(auf(i).flatMap(x => [x, ...ahnen(x)]));
// h = 0 Einstieg, 1 Aufbau, 2 Fortgeschritten; v = Kennungen des unmittelbaren Vorwissens. Bei mehreren Themen zählt das schwerste.
function vorwissen(k) { const a = [...new Set(k.flatMap(auf))].filter(x => !k.includes(x)), v = a.filter(x => !a.some(y => ahnen(y).has(x))), t = Math.max(...k.map(tiefe)); return { h: !v.length ? 0 : t > 3 ? 2 : 1, ...(v.length ? { v: v.map(x => 'raum:' + x) } : {}) } }

// ---------- Schule
function schule() {
  const o = n => join(HIER, '../sek1/studio', n + '.js'), { A, B, C, D } = lade(['liste', 'inhalte', 'stufen', 'suche'].map(o), 'A: window.STUDIO, B: window.INHALTE, C: window.STUFEN, D: SUCHWORTE');
  const gruppen = [...C.kapitel.map(k => ['k' + k.k, k.name]), ...Object.entries(B.zusatz).map(([id, z]) => [id, z.name])], W = {};
  for (const s of C.stufen) W[s.id] = { name: s.name, g: 'k' + s.k, f: ['gl', 'tm', 'os'].filter(f => s[f]), w: D[s.id] || '' };
  for (const id in B.zusatz) W[id] = { name: B.zusatz[id].name, g: id, f: B.zusatz[id].fuer, w: B.zusatz[id].worte };
  const l = [], dazu = (i, a, t, s, kann, link, mehr = {}) => { const k = Object.keys(kann).filter(x => W[x]); l.push({ i, a, t, s, g: [...new Set(k.map(x => W[x].g))], f: mehr.fuer || [...new Set(k.flatMap(x => W[x].f))], w: [...k.map(x => W[x].name + ' ' + W[x].w), mehr.worte || ''].join(' ').trim(), l: link, ...vorwissen(k), ...(mehr.d ? { d: mehr.d } : {}) }) };
  for (const s of C.stufen) if (s.raum) dazu('raum:' + s.id, 'Fachraum', s.name, s.raum[1] === s.name ? 'Schritt für Schritt erklärt.' : s.raum[1] + '.', { [s.id]: '' }, 'sek1/spiel.html?s=schule&raum=' + s.id);
  for (const s of A.spiele) {
    if (s.versteckt || s.bis || s.gruppe === 'spielecke') continue;
    const kann = { ...s.kann }; if (s.id === 'block') for (const x of C.stufen) if (x.block) kann[x.id] = '';
    if (Object.keys(kann).length) dazu('spiel:' + s.id, s.gruppe === 'missionen' ? 'Mission' : 'Spiel', s.name, 'Thema: ' + s.thema + '.', kann, 'sek1/spiel.html?s=' + s.id, { d: s.tasten ? s.geraet || 'nur mit Tastatur' : '' });
  }
  for (const e of B.liste) if (C.live.includes(e.id)) dazu('inhalt:' + e.id, e.art === 'uebung' ? 'Übung' : 'Mission', e.name, e.satz, e.kann, e.link.startsWith('../') ? e.link.slice(3) : 'sek1/' + e.link, { fuer: e.fuer, worte: e.worte });
  return { gruppen, themen: l };
}

// ---------- Werk: Kapitel zu Bereichen zusammengefasst. Kennt die Liste ein Kapitel nicht, landet es unter „Weitere“ und wird gemeldet.
const BEREICH = { sps: 'SPS und Programmieren', regel: 'Regelungstechnik', pneu: 'Pneumatik und Hydraulik', sensor: 'Sensoren und Antriebe', sicher: 'Maschinensicherheit', ibn: 'Inbetriebnahme und Fehlersuche', cnc: 'CNC und Qualität', rob: 'Robotik', daten: 'Industrie 4.0 und Daten', ki: 'Künstliche Intelligenz', erp: 'Aufträge, Planung und Logistik', it: 'IT-Sicherheit und Datenschutz', ofl: 'Verzinkerei und Einbrennofen', mehr: 'Weitere' };
const ZU = { '': 'sps', scl: 'sps', rezept: 'sps', hmi: 'sps', misch: 'regel', regmpc: 'regel', regrl: 'regel', pneu: 'pneu', epneu: 'pneu', ibstoer: 'pneu', hydraulik: 'pneu', sensor: 'sensor', iolink: 'sensor', antrieb: 'sensor', servo: 'sensor', sicher: 'sicher', ibn: 'ibn', ibfinal: 'ibn', cnc: 'cnc', regelkarte: 'cnc', rob: 'rob', schweiss: 'rob', itsec: 'it', kommi: 'erp', fluss: 'erp', flussein: 'erp', zink: 'ofl', warten: 'ofl', kettenzug: 'ofl', ofen: 'ofl', 24: 'erp', 25: 'erp', 26: 'erp', 27: 'erp', 28: 'erp', 22: 'erp', 32: 'ki', 23: 'ki', 69: 'ki', 73: 'ki', smart: 'daten' };
// Diese 88 Aufträge zeigen über den Direktlink ein Sperrfenster („setzt Vorwissen voraus“), gemessen von Factory Sim an zz107 am 1.1.2027. Die Lehrkraftseite zeigt sie, gibt sie aber nicht in Codes. Fällt die Sperre: hier streichen und mit --werk neu erzeugen.
const reihe = (k, a, b) => Array.from({ length: b - a + 1 }, (_, i) => k + (a + i));
const GESPERRT = new Set(['1.1', '1.2', '1.3', ...reihe('2.', 1, 6), ...reihe('3.', 1, 5), '4.1', '4.2a', '4.2b', '4.2', '4.3', '4.4', '4.5', '4.6', '4.7', '5.0', '5.Z', '5.1', '5.2', '5.3', '5.5', '5.6', '5.7', '5.F', 'V.1', 'V.2', 'V.3', 'P.1', 'S.1', ...reihe('S.', 7, 19), 'KI.4', 'KI.5', ...reihe('EN.', 1, 4), ...reihe('ER.', 1, 14), 'SI.1', 'SI.9', 'SI.10', 'SI.11', 'SE.7', 'RZ.4', 'ST.1', 'AN.3', 'AN.4', ...reihe('MF.', 1, 3), ...reihe('HM.', 1, 6)]);
async function werk() {
  const { chromium } = createRequire('/')(process.env.PLAYWRIGHT || 'playwright'), http = await import('node:http');
  const srv = http.createServer((q, a) => { try { const d = readFileSync(join(HIER, '..', decodeURIComponent(q.url.split('?')[0]))); a.writeHead(200, { 'content-type': /html/.test(q.url) ? 'text/html' : 'application/octet-stream' }); a.end(/html/.test(q.url) ? String(d).replace(/(\w+)\.schnupper=\{id:/, '(window.FSIM_SPIEL=$1).schnupper={id:') : d) } catch { a.writeHead(404); a.end() } }); await new Promise(f => srv.listen(0, '127.0.0.1', f));
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
  await p.goto(`http://127.0.0.1:${srv.address().port}/factory-sim/pc.html?auftrag=0.1`, { waitUntil: 'commit' }); await p.waitForFunction(() => window.FSIM && FSIM.STAGES && FSIM.STAGES.length, null, { timeout: 90000 });
  // Das Spiel selbst sagt, welche Aufträge bei leerem Spielstand vorher kommen (sperre). Dafür reicht die ausgelieferte Seite oben das Spielobjekt heraus.
  const r = await p.evaluate(() => { const G = window.FSIM_SPIEL; if (!G || !G.sperre) throw Error('Spielobjekt nicht gefunden, Vorwissen nicht lesbar'); Object.assign(G.S, { done: {}, teacher: 0, beruf: '' }); const kern = FSIM.STAGES.filter(s => !s.strand).sort((a, b) => a.id - b.id), ende = s => kern[kern.indexOf(s) - 1]?.missions.filter(m => !m.tier && !m.frei && !m.nrFix).pop()?.id;
    // sperre nennt nur das Nötigste. Dazu kommt, was das Spiel selbst anzeigt: die SPS-Stufe davor oder die Bedingung des ganzen Kapitels.
    const mehr = (s, m) => m.frei ? [] : [s.strand ? !s.free && s.req : ende(s)].filter(x => x && x !== m.id);
    return { v: FSIM.VERSION, s: FSIM.STAGES.map(s => ({ id: String(s.id), strand: s.strand || '', t: s.title, l: s.label || '', m: s.missions.map(m => [m.id, m.title, m.nr || '', [...new Set([...G.sperre(m), ...mehr(s, m)])]]) })) } }); await b.close(); srv.close();
  const vor = new Map(r.s.flatMap(s => s.m.map(m => [m[0], m[3]]))), alle = (i, da = new Set()) => { for (const x of vor.get(i)) if (!da.has(x)) { da.add(x); alle(x, da) } return da };
  const wissen = i => { const n = alle(i).size, v = vor.get(i).filter(x => !vor.get(i).some(y => y !== x && alle(y).has(x))); return { h: n > 9 ? 2 : n ? 1 : 0, ...(n ? { v, vn: n } : {}) } };
  const themen = [], da = new Set();
  for (const s of r.s) { const g = s.strand === 'smart' && ZU[s.id] || ZU[s.strand] || 'mehr'; if (g === 'mehr') console.log('Kapitel ohne Bereich:', s.strand, s.t); da.add(g); for (const [i, t, nr] of s.m) themen.push({ i, a: nr || i, t, s: s.t, g: [g], f: [], w: s.l + ' ' + BEREICH[g], l: 'factory-sim/?auftrag=' + encodeURIComponent(i), ...wissen(i), ...(GESPERRT.has(i) ? { zu: 1 } : {}) }) }
  return { v: r.v, gruppen: Object.entries(BEREICH).filter(([g]) => da.has(g)), themen };
}

const NICHT = [37, 240]; // ergäben „18“ und „88“ im Code
function nummern(neu, war, name) {
  const nach = new Map(neu.themen.map(t => [t.i, t])), themen = []; let n = 0;
  for (const t of war.themen) { const x = nach.get(t.i); nach.delete(t.i); themen.push(x ? { n: t.n, ...x } : { ...t, weg: 1 }); if (!x && !t.weg) console.log(name, 'verschwunden:', t.i); n = Math.max(n, t.n) }
  for (const t of nach.values()) { do n++; while (NICHT.includes(n)); themen.push({ n, ...t }) }
  if (n > 840) throw Error('zu viele Nummern'); console.log(name, themen.filter(t => !t.weg).length, 'Themen,', nach.size, 'neu'); return { ...(neu.v ? { v: neu.v } : {}), gruppen: neu.gruppen, themen };
}
const S = nummern(schule(), alt.S, 'Schule'), W = process.argv.includes('--werk') ? nummern(await werk(), alt.W, 'Werk') : alt.W;
const text = K => `{${K.v ? ` v: ${JSON.stringify(K.v)},` : ''} gruppen: ${JSON.stringify(K.gruppen)}, themen: [\n${K.themen.map(t => JSON.stringify(t)).join(',\n')}\n] }`;
writeFileSync(ZIEL, `// Erzeugt von katalog.mjs. n = feste Nummer im Spielcode, nie ändern. i Kennung, a Art oder Nummer, t Titel, s Beschreibung, g Bereiche, f Zielgruppen, w Suchwörter, l Adresse, d Gerät, h Vorwissen (0 Einstieg, 1 Aufbau, 2 fortgeschritten), v unmittelbar vorausgesetzte Kennungen, vn wie viele Aufträge insgesamt davor, zu = öffnet noch nicht per Direktlink, weg = gibt es nicht mehr\nwindow.KATALOG = { S: ${text(S)}, W: ${text(W)} };\n`);
