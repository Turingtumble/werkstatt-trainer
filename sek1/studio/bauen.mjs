// Beta-Test-Studio: löst die eingebetteten Spiele aus ../schulgelaende.html heraus und legt jedes als eigene Seite ab.
// Aufruf nach jeder neuen Version des Hauptspiels:  node sek1/studio/bauen.mjs
// Auch nach dem Austausch einer einzelnen Spieldatei (mondsprung.html, london-zug.html …) aufrufen, damit stand.js stimmt.
// Geändert werden nur technische Stellen (siehe unten), nie Inhalte, Kennungen oder Spielstand-Schlüssel.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HIER = dirname(fileURLToPath(import.meta.url));
const haupt = oeffentlich(readFileSync(join(HIER, '../schulgelaende.html'), 'utf8'));
writeFileSync(join(HIER, '../schulgelaende.html'), haupt);

// Diese Seite ist öffentlich: Von den Schulgebäuden bleibt nur, was man auch von außen sieht (Umrisse, Außenwände, Fenster).
// Seit Schulgelände 2.0 ist die Vorlage schon so gebaut (offene Etagen, erfundene Plätze) und bleibt unverändert. Das hier ist die zweite Sicherung:
// Fände sich doch eine Innenwand, fällt sie weg, und je Fachraum steht nur noch ein erfundener Raum für die Lernpatin.
function oeffentlich(html) {
  const lies = (t, T) => { const b = Buffer.from(t, 'base64'); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)) };
  const FACHRAUM = ['H0', 'H1', 'M0', 'G1', 'G2', 'N1', 'SLZ0'], NAH = 80; // cm
  let n = 0, entfernt = 0;
  html = html.replace(/(?:^\/\/[^\n]*\n){0,3}const GEBAEUDE = (\{"TH":[^\n]*\});?$/m, (alles, json) => {
    n++; const D = JSON.parse(json);
    for (const T of D.teile) {
      const rand = []; let innen = 0;
      for (const { p } of T.d) { const P = lies(p, Int32Array); for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) rand.push([P[j], P[j + 1], P[i], P[i + 1]]) }
      const nah = (x, y) => rand.some(([a, b, c, d]) => { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - t * u, y - b - t * v) < NAH });
      const aussen = t => { const Q = lies(t, Int16Array), R = []; for (let i = 0; i < Q.length; i += 4) { const [a, b, c, d] = Q.slice(i, i + 4); if (nah(a, b) && nah(c, d) && nah(a, d) && nah(c, b) && nah((a + c) / 2, (b + d) / 2)) R.push(a, b, c, d); else innen++ } return Buffer.from(new Int16Array(R).buffer).toString('base64') };
      T.w = aussen(T.w); if (T.l) T.l = aussen(T.l);
      if (!innen) continue;
      entfernt += innen;
      const raum = (T.r || []).find(r => r[2] >= 55 && r[2] <= 130 && r[3] >= 2.6) || (T.r || [])[0];
      T.r = FACHRAUM.includes(T.b + T.e) && raum ? [[Math.round(raum[0] / 200) * 200, Math.round(raum[1] / 200) * 200, 60, 3]] : [];
    }
    if (!entfernt) return alles;
    console.log('Achtung: Innenwände aus den Gebäudedaten entfernt:', entfernt);
    return '// Sek 1 · Schulgebäude, vereinfacht für die öffentliche Seite (studio/bauen.mjs)\nconst GEBAEUDE = ' + JSON.stringify(D) + ';';
  });
  if (n !== 1) throw new Error('Gebäudedaten nicht gefunden, bitte prüfen, bevor die Seite öffentlich wird');
  for (const [alt, neu] of [
    ['Gebäude nach den Brandschutzplänen (nur Raumaufteilung), echte Dächer', 'Echte Dächer'],
    [' und Brandschutz-Übersicht 2020', ''], [/ nach den Brandschutzplänen(?: 2020)?(?: \([^)\n]*\))?/g, ''], [' (Brandschutzplan)', ''], ['Brandschutzplan-Namen: ', ''],
  ]) html = html.replaceAll(alt, neu);
  if (/Brandschutz|nicht weitergeben/i.test(html)) throw new Error('Hinweis auf interne Pläne gefunden, bitte prüfen, bevor die Seite öffentlich wird');
  return html;
}

const zwischen = (von, bis) => {
  const i = haupt.indexOf(von); if (i < 0) throw new Error('Nicht gefunden: ' + von);
  return haupt.slice(i + von.length, haupt.indexOf(bis, i));
};
const fenster = {};
new Function('window', 'window.GAMES=' + zwischen('<script>window.GAMES=', '</script>'))(fenster);
const GAMES = fenster.GAMES;

// Einmal für alle: three.js liegt im Hauptspiel nur einmal, die Spiele holen es sich dort aus dem Elternfenster.
writeFileSync(join(HIER, 'three-src.js'), zwischen('<script id="three-src">', '</script>'));

const TOUCH = "matchMedia('(pointer:coarse)').matches";
const LADER = /<script>\(function \(\) \{ var w = window, q = null;(?:(?!<\/script>)[^])*?getElementById\('three-src'\)(?:(?!<\/script>)[^])*?\}\)\(\);/g;
// [Spiel, alt, neu]: Das Hauptspiel enthält die PC-Fassungen. Hier entscheidet das Gerät über die Bedienung.
const ERSETZEN = [
  ['gang', 'const PC = true;', `const PC = !${TOUCH};`],
  ['block', 'const TOUCH=false;', `const TOUCH=${TOUCH};`],
  // Die Tastaturzeile lag am Handy unter den Knöpfen für Lenken und Gas
  ['formel', '#kh{position:absolute;', '@media (pointer:coarse){#kh{display:none}}#kh{position:absolute;'],
  // Ein Querverweis auf claude.ai verlangt eine Anmeldung, im Studio liegt das Spiel nebenan
  ['nrw', 'https://claude.ai/artifact/UEcEKhG6QGuSBTMb2cSqfw', '../spiel.html?s=parabel'],
];

// Diese Seiten sind im Studio schon weiter als im Hauptspiel und werden nicht überschrieben.
// [Spiel]: Prüfsumme der herausgelösten Fassung, auf der die neuere beruht. Ändert sie sich, muss jemand entscheiden:
// Steckt der neue Stand jetzt im Hauptspiel, die Zeile löschen. Sonst die neuere Fassung auf die neue Vorlage übertragen und die Prüfsumme anpassen.
const VORAUS = {
};

// Seit dem 22.12.2026 nicht mehr im Studio. Im Hauptspiel können sie noch stecken, eine eigene Seite bekommen sie nicht.
const OHNE = ['london', 'menden', 'backrooms'];
// Spiele der Spielecke liegen im Studio als eigene, vollständige Dateien. Die Kopien im Schulgelände holen sich Schrift und 3D von dort und ersetzen sie nicht.
const EIGENE = ['schach', 'wuerfel', 'go', 'viererlei', 'g2048', 'nonogramm', 'fremdwort'];

for (const [id, quelle] of Object.entries(GAMES)) {
  if (id === 'querpass') continue; // liegt als eigene Seite ../querpass.html im Studio, mit demselben Spielstand
  if (OHNE.includes(id) || EIGENE.includes(id) || id.startsWith('gespraech_') || id === 'galtonbrett') continue; // gespraech_…: Einstiege und Galton-Brett, laufen nur im Schulgelände
  let n = 0;
  let html = quelle.replace(LADER, () => { n++; return '<script src="three-src.js"></script>\n<script>'; });
  for (const [spiel, alt, neu] of ERSETZEN) if (spiel === id) {
    if (html.split(alt).length !== 2) throw new Error(`${id}: „${alt}“ kommt ${html.split(alt).length - 1}-mal vor, erwartet 1`);
    html = html.replace(alt, () => neu);
  }
  if (html.includes("getElementById('three-src')")) throw new Error(id + ': three.js-Lader nicht ersetzt');
  if (VORAUS[id]) {
    if (createHash('sha256').update(html).digest('hex').slice(0, 16) !== VORAUS[id]) throw new Error(id + ': im Hauptspiel geändert, siehe VORAUS');
    console.log(id.padEnd(10), 'bleibt, im Studio liegt die neuere Fassung');
    continue;
  }
  writeFileSync(join(HIER, id + '.html'), html);
  console.log(id.padEnd(10), (html.length / 1024).toFixed(0).padStart(5), 'KB, three.js-Lader ersetzt:', n);
}

// Diese Seiten werden per QR-Code direkt geöffnet und hätten dann keinen Rückweg: Sie wechseln auf die Spielseite mit der Leiste.
for (const id of ['mondsprung', 'querpass']) {
  const pfad = join(HIER, '..', id + '.html'), html = readFileSync(pfad, 'utf8');
  const zeile = `<script>if (top === self) location.replace('spiel.html?s=${id}')</script>`;
  if (html.includes(zeile)) continue;
  if (html.split('<head>').length !== 2) throw new Error(id + ': <head> nicht eindeutig');
  writeFileSync(pfad, html.replace('<head>', () => '<head>\n' + zeile));
}

// Auch der gedruckte QR-Code „Schulgelände“ zeigt auf die Spieldatei selbst. Nur die nackte Adresse wechselt: Mit # oder ? (Klasse, Bildungsgang, Rundgang) bleibt alles, wie es ist.
{
  const pfad = join(HIER, '../schulgelaende.html'), html = readFileSync(pfad, 'utf8');
  const zeile = `<script>if (top === self && !location.hash && !location.search) location.replace('spiel.html?s=schule')</script>`, kopf = /^<!DOCTYPE html>\s*<html[^>]*><head>/i.exec(html);
  if (!html.includes(zeile)) {
    if (!kopf) throw new Error('schulgelaende: <head> nicht gefunden');
    writeFileSync(pfad, kopf[0] + '\n' + zeile + html.slice(kopf[0].length));
  }
}

// Alle übrigen Kacheln: Wer die Spieldatei selbst öffnet, hatte weder Rückweg noch Vollbild-Knopf. Nur die nackte Adresse im Netz wechselt, örtliche Prüfungen und Adressen mit # oder ? bleiben.
// Seiten mit eigenem Vollbild-Knopf (vbKnopf) brauchen es nicht.
const LISTE = {}; new Function('window', readFileSync(join(HIER, 'liste.js'), 'utf8'))(LISTE);
for (const { id, datei, versteckt } of LISTE.STUDIO.spiele) {
  if (!datei || versteckt || ['mondsprung', 'querpass', 'schule'].includes(id)) continue;
  const pfad = join(HIER, '..', datei), html = readFileSync(pfad, 'utf8'), marke = '/* Leiste */';
  if (html.includes(marke) || html.includes('vbKnopf')) continue;
  const kopf = /^\s*<!DOCTYPE html>\s*<html[^>]*>\s*<head>/i.exec(html); if (!kopf) throw new Error(id + ': <head> nicht gefunden');
  const zeile = `<script>${marke}if (top === self && !location.hash && !location.search && /^https/.test(location.protocol)) location.replace('${datei.includes('/') ? '../' : ''}spiel.html?s=${id}')</script>`;
  writeFileSync(pfad, kopf[0] + '\n' + zeile + html.slice(kopf[0].length));
}

// Für den Filter auf der Startseite (filter.js): Stufen, Fachräume und Blockwelt-Aufträge, so wie sie im Hauptspiel stehen, dazu, welche Einträge aus inhalte.js schon online sind.
new Function('window', readFileSync(join(HIER, 'inhalte.js'), 'utf8'))(fenster);
writeFileSync(join(HIER, 'stufen.js'), '// Erzeugt von bauen.mjs, nicht von Hand ändern\nwindow.STUFEN = ' + JSON.stringify(stufenAus(haupt), null, 1) + ';\n');

function stufenAus(html) {
  const von = html.indexOf('const ORTE = {'), bis = html.indexOf('// Erasmus-Tafel am Eingang');
  if (von < 0 || bis < von) throw new Error('Filter: Stufenliste im Hauptspiel nicht gefunden');
  let quelle = html.slice(von, bis);
  const D = new Function(quelle + '\nreturn { STUFEN, KAPITEL, ORTE, BG, THEMEN }')();
  // Fachräume: Einträge '6.4': { … figur: '…', ziel: '…' in LERN und GRUND
  const raum = {};
  for (const [, nr, figur, ziel] of html.slice(bis).matchAll(/^\s*(?:LERN\[|GRUND\[)?'(\d\.G?\d)'\]?\s*[:=]\s*\{\s*(?:ort: [^\n]{1,40}?, )?figur: '([^'\n]+)', ziel: '([^'\n]+)'/gm)) raum[nr] = [figur, ziel];
  const stufen = D.STUFEN.map(s => {
    const auftrag = s.spiel === 'block' ? [s.auftrag] : [];
    for (const [text, spiel] of s.z) if (spiel === 'block') auftrag.push(text.replace(/ \(Blockwelt\)$/, ''));
    return { id: s.id, name: s.name, k: s.k, ...(raum[s.nr] && { raum: raum[s.nr], wo: D.ORTE[D.KAPITEL[s.k - 1].geb].name }), ...(auftrag.length && { block: auftrag }),
      ...((s.grund || D.BG.hsa.basis.includes(s.nr)) && { gl: 1 }), ...(D.THEMEN.tm.st[s.id] && { tm: D.THEMEN.tm.st[s.id][1] }), ...(D.THEMEN.os.st[s.id] && { os: D.THEMEN.os.st[s.id][1] }) };
  });
  // Tippfehler sofort melden: unbekannte Kennungen, fehlende Dateien
  const bekannt = new Set([...stufen.map(s => s.id), ...Object.keys(fenster.INHALTE.zusatz)]);
  new Function('window', readFileSync(join(HIER, 'liste.js'), 'utf8'))(fenster);
  for (const e of [...fenster.STUDIO.spiele, ...fenster.INHALTE.liste]) for (const k in e.kann || {}) if (!bekannt.has(k)) throw new Error(`Filter: ${e.id} nennt die unbekannte Kennung „${k}“`);
  const live = fenster.INHALTE.liste.filter(e => !e.marke || readFileSync(join(HIER, '..', e.marke[0]), 'utf8').includes(e.marke[1])).map(e => e.id);
  for (const e of fenster.INHALTE.liste) if (!e.link.startsWith('spiel.html')) readFileSync(join(HIER, '..', e.link));
  // Die Spielseite öffnet einen Fachraum über SCHULE.lernStart (oeffneZiel in ../spiel.html). Fehlt das eines Tages, erscheinen die Fachräume nicht mehr im Filter.
  const direkt = /window\.SCHULE = \{[^\n]*\bS, STUFEN\b[^\n]*\blernStart, LERN\b[^\n]*\bzeigeOrt\b/.test(html);
  console.log('Filter    ', stufen.filter(s => s.raum).length, 'Fachräume', direkt ? '' : '(ACHTUNG: nicht direkt zu öffnen, darum ausgeblendet)', '·', live.length, 'von', fenster.INHALTE.liste.length, 'Inhalten online, es fehlen:', fenster.INHALTE.liste.filter(e => !live.includes(e.id)).map(e => e.id).join(', ') || 'keine');
  return { direkt, kapitel: D.KAPITEL.map(K => ({ k: K.k, name: K.name })), stufen, live };
}

// Spielstand als Datei: speicher.js sichert nur Schlüssel, die es kennt. Ein neuer Schlüssel fehlte sonst still in jeder gesicherten Datei.
{
  const w = { addEventListener() { } }; new Function('window', 'addEventListener', readFileSync(join(HIER, 'speicher.js'), 'utf8'))(w, () => { });
  const neu = new Set();
  for (const { datei } of fenster.STUDIO.spiele) for (const [, k] of readFileSync(join(HIER, '..', datei), 'utf8').matchAll(/['"`]((?:sek1-|blockwelt\d+-|mondsprung-|formel-m-|offroad-m-|kette-m-|parabel-labor-|mathe-backrooms-|boxengasse-|endloser-gang-)[a-z0-9-]*[a-z0-9])['"`]/g)) if (!w.SEK1_SPEICHER.bekannt(k)) neu.add(k + ' (' + datei + ')');
  if (neu.size) console.log('ACHTUNG, unbekannte Speicherschlüssel, bitte in studio/speicher.js eintragen:', [...neu].join(', '));
}

// Prüfsumme je Spieldatei: spiel.html hängt sie an die Adresse. So lädt der Browser neue Fassungen sofort,
// unveränderte Spiele kommen weiter aus dem Zwischenspeicher.
new Function('window', readFileSync(join(HIER, 'liste.js'), 'utf8'))(fenster);
const stand = {};
for (const { datei } of fenster.STUDIO.spiele) stand[datei] = createHash('sha256').update(readFileSync(join(HIER, '..', datei))).digest('hex').slice(0, 10);
// Ebenso für die Vorschaubilder der Kacheln: Ein neues Bild bekommt eine neue Adresse und erscheint sofort.
const bilder = {};
for (const { id } of fenster.STUDIO.spiele) { const b = join(HIER, 'bild', id + '.jpg'); if (existsSync(b)) bilder[id] = createHash('sha256').update(readFileSync(b)).digest('hex').slice(0, 8); }
writeFileSync(join(HIER, 'stand.js'), '// Erzeugt von bauen.mjs, nicht von Hand ändern\nwindow.STAND = ' + JSON.stringify(stand, null, 1) + ';\nwindow.BILDSTAND = ' + JSON.stringify(bilder) + ';\n');
