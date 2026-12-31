// Spielstand als Datei: „Speichern unter …“ und „Laden“ für alle Spiele zusammen (Vorgabe 24.12.2026).
// Eine Datei für Startseite, Spielseite und Schulgelände. Format und Regeln: FORMAT.md im Paket sek1-speichern.
// NEUES SPIEL oder neuer Speicherschlüssel: unten in TEILE eintragen, sonst fehlt er in der Datei. bauen.mjs warnt, wenn ein Schlüssel hier unbekannt ist.
// Es gilt eine Positivliste. Nie hinein: Adressen der KI-Tutoren, Lehrkraft-PIN und Freigaben, Spielerzeichen, Einstellungen des Geräts.
window.SEK1_SPEICHER = (() => {
  'use strict';
  // [Kennung, Name, Schlüssel (Text oder Muster)]. Kennungen nie umbenennen, sie stehen in den Dateien. Reihenfolge = Reihenfolge der Anzeige.
  const TEILE = [
    ['schule', 'Schulgelände', ['sek1-schule-v1', 'sek1-stand', 'sek1-splitter', 'sek1-figur', 'sek1-frei-pos', 'sek1-frei-tut', 'sek1-gmission', 'sek1-fahrten', /^sek1-gespraech-[a-z0-9-]+$/]],
    ['heft', 'Schreibheft', [/^sek1-schreibheft(-[a-z0-9-]+)?$/]],
    ['formel', 'Formel m', ['formel-m-v1', 'formel-m-telemetrie-v1']],
    ['block', 'Blockwelt', ['blockwelt6-index', /^blockwelt6-p-[a-z0-9]+$/]],
    ['mondsprung', 'Mondsprung', ['mondsprung-proto-v1', 'mondsprung-belohnungen']],
    ['skifahrt', 'Skifahren', ['sek1-skifahrt-v1']],
    ['nachtschicht', 'Nachtschicht', ['sek1-nachtschicht']],
    ['querpass', 'Querpass', ['sek1-querpass']],
    ['mond', 'Gestrandet auf dem Mond', ['sek1-mond-mission-v1', 'sek1-mondstation']],
    ['chester', 'Chester', ['sek1-chester-v1']],
    ['london', 'London', ['sek1-london-zug-v1']],
    ['doetinchem', 'Doetinchem', ['sek1-doetinchem-v1']],
    ['nimes', 'Nîmes', ['sek1-nimes-v1']],
    ['montevideo', 'Montevideo', ['sek1-montevideo-v1']],
    ['berlin', 'Berlin', ['sek1-berlin-v1']],
    ['sorpesee', 'Sorpesee', ['sek1-sorpesee-kapelle-v1']],
    ['freiwurf', 'Der Freiwurf', ['sek1-freiwurf']],
    ['festessen', 'Das Festessen', ['sek1-festessen']],
    ['labor', 'Versuchslabor', ['sek1-hoennelab', 'sek1-stoerfall', 'sek1-wetter-schulfest', 'sek1-netz']],
    ['staende', 'Stände am S-Gebäude', ['sek1-schwarzlicht', 'sek1-lostrommel']],
    ['drehmaschine', 'Die Drehmaschine rattert', ['sek1-drehmaschine']],
    ['rampe', 'Die Rampe für den Bus', ['sek1-rampe']],
    ['wurfmaschine', 'Die Schokokuss-Maschine', ['sek1-wurfmaschine']],
    ['wuerfel', 'Zauberwürfel', ['sek1-wuerfel']],
    ['schach', 'Schach', ['sek1-schach']],
    ['go', 'Go', ['sek1-go']],
    ['viererlei', 'Viererlei', ['sek1-viererlei']],
    ['g2048', '2048', ['sek1-g2048']],
    ['nonogramm', 'Nonogramme', ['sek1-nonogramm']],
    ['fremdwort', 'Imposter', ['sek1-fremdwort']],
    ['tagesraetsel', 'Rätsel des Tages', ['sek1-tagesraetsel']],
    ['gang', 'Der endlose Gang', ['endloser-gang-v1']],
    ['escape', 'Escape', ['boxengasse-escape-v1']],
    ['galton', 'Galtonberg', ['kette-m-v2', 'kette-m-v2-oberstufe']],
    ['galtonbrett', 'Galton-Brett', ['sek1-galtonbrett']],
    ['parabel', 'Parabel-Labor', ['parabel-labor-v1', 'parabel-labor-v2']],
    ['offroad', 'Offroad m', ['offroad-m-v1']],
    ['alt', 'Ältere Ausflüge', [/^sek1-stadt-(?!grafik)[a-z0-9-]+$/, 'sek1-iserlohn-v1', 'sek1-london-v1', 'mathe-backrooms-v1']],
  ];
  // Bleibt absichtlich auf dem Gerät (nur für die Warnung in bauen.mjs)
  const BLEIBT = [/^(sek1|factorysim)-tutor/, 'sek1-schule-lk', 'sek1-lehrercode', 'sek1-frei', 'sek1-navi', 'sek1-look', 'sek1-rand', 'sek1-licht-aus', 'sek1-maus', 'sek1-grafik', 'sek1-stil2-sorpesee', 'formel-m-anlass', 'sek1-leistung', 'sek1-stimmung', 'sek1-musik-ton', 'sek1-test', 'sek1-fps', 'sek1-studio', 'sek1-hemer-vor', 'sek1-startbild', 'sek1-ortssuche', 'sek1-backrooms-pool', /^sek1-stadt-grafik/, 'sek1-querpass-v01', 'formel-m-pad', 'formel-m-gyro', 'blockwelt6-optionen', 'blockwelt2-index', /^studio-/];
  // Im Schulgelände stellt die Lehrkraft diese Felder ein. Sie gelten für das Gerät: nicht in die Datei, beim Laden bleiben sie stehen.
  const LEHR = ['klasse', 'klassen', 'frei', 'kapFrei', 'alles', 'mondFrei', 'lkGesehen', 'lkWdh', 'querZu'], GANG = ['bg', 'nurBasis', 'fb'];
  const MARKE = 'studio-sicherung', TAG = 864e5, MAX = 20e6;
  const LS = () => window.localStorage, roh = k => { try { return LS().getItem(k) } catch (e) { return null } };
  const alle = () => { try { return Object.keys(LS()) } catch (e) { return [] } };
  const obj = o => !!o && typeof o === 'object' && !Array.isArray(o), lies = t => { try { return JSON.parse(t) } catch (e) { return null } };
  const passt = (k, regel) => regel.some(r => typeof r === 'string' ? r === k : r.test(k));
  const teilVon = k => (TEILE.find(t => passt(k, t[2])) || [])[0];

  // ---------- Factory Sim: eigener Abschnitt, genau so aufgebaut wie dessen Einzeldatei. Regeln von dort (zz88 und schicht-lk aus zz89, 24.12.2026), nur in Absprache ändern.
  const FNIE = /^fsim-(probe|tab|game-sicher|game-defekt|fehler|lk|lk-hallo|schicht-lk|wandcode|platz|ruf.*|tutor|teams.*|ver|ui|lay|swap|kam|kamfahrt|technik|messwerte|frei|ruhe|nopause|jagdangebot|stoer.*|wall|vollbild.*|keysmini|[a-z0-9]+pos|[a-z0-9]{2,3}p|auftrag~.*)$/;
  const fsimDarf = k => /^fsim[\w-]*$/.test(k) && !FNIE.test(k), FH = 'fsim-game';
  const ohneLehrer = t => { const g = lies(t); if (!obj(g)) return t; delete g.teacher; return JSON.stringify(g) };

  // ---------- Einpacken
  function packe() {
    const teile = {}; let fsim = null;
    for (const k of alle()) {
      const v = roh(k), t = teilVon(k); if (v === null) continue;
      if (t) { const w = saeubereRaus(k, v); if (w !== null) (teile[t] = teile[t] || {})[k] = w } else if (fsimDarf(k)) (fsim = fsim || {})[k] = k === FH ? ohneLehrer(v) : v;
    }
    const zeit = new Date().toISOString(), d = { schichtwechsel: 1, zeit, teile };
    if (fsim && fsimGut(fsim)) d.factorySim = { fsimStand: 1, zeit, daten: fsim };
    return d;
  }
  function saeubereRaus(k, v) {
    if (k !== 'sek1-schule-v1' && k !== 'sek1-stand') return v;
    const o = lies(v); if (!obj(o)) return null;
    for (const f of k === 'sek1-stand' ? ['pinHash', 'zeichen', 'profilFest'] : LEHR) delete o[f];
    return JSON.stringify(o);
  }
  const fsimGut = d => { const g = lies(d[FH]); return obj(g) && obj(g.done) && typeof g.cur === 'string' };

  // ---------- Prüfen: Eine Datei kann von irgendwem kommen. Unbekanntes fällt weg, HTML in Texten wird unschädlich.
  const zahm = t => t.replace(/<(?=[a-z!/?][^<]*=)|<(?=\/?(script|iframe|object|embed|style|svg|math|link|meta|base|form)\b)/gi, '‹').replace(/(["']\s*)on([a-z]+)\s*=/gi, '$1on$2 ');
  const zahmTief = (v, st, feld) => typeof v === 'string' ? st && feld === 'st' ? v : zahm(v) : Array.isArray(v) ? v.map(x => zahmTief(x, st)) : obj(v)
    ? Object.fromEntries(Object.entries(v).filter(([k]) => !/^(__proto__|constructor|prototype)$/.test(k)).map(([k, x]) => [zahm(k), zahmTief(x, st, k)])) : v;
  function pruefe(text) {
    const d = lies(String(text).replace(/^\uFEFF/, '')); if (!obj(d)) return null;
    if (d.fsimStand === 1) return pruefe(JSON.stringify({ schichtwechsel: 1, zeit: d.zeit, teile: {}, factorySim: d })); // Einzeldatei aus Factory Sim
    if (typeof d.schichtwechsel !== 'number') return null;
    if (d.schichtwechsel !== 1) return { neuer: true };
    const aus = { zeit: /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(d.zeit) ? Date.parse(d.zeit) || 0 : 0, teile: {}, fsim: null };
    for (const [id] of TEILE) {
      const q = obj(d.teile) && Object.prototype.hasOwnProperty.call(d.teile, id) ? d.teile[id] : null; if (!obj(q)) continue;
      const z = {};
      for (const [k, v] of Object.entries(q)) {
        if (typeof v !== 'string' || teilVon(k) !== id) continue;
        const o = lies(v);
        if (o !== null && typeof o === 'object') z[k] = JSON.stringify(zahmTief(o)); else if (/^[\w.:-]{1,40}$/.test(v)) z[k] = v; // Figur und Einstieg sind einfache Wörter
      }
      for (const k of ['sek1-schule-v1', 'sek1-stand']) if (z[k]) { const o = saeubereRaus(k, z[k]); if (o) z[k] = o; else delete z[k] }
      if (Object.keys(z).length) aus.teile[id] = z;
    }
    const f = d.factorySim;
    if (obj(f) && f.fsimStand === 1 && obj(f.daten)) {
      const z = {};
      for (const [k, v] of Object.entries(f.daten)) if (fsimDarf(k) && typeof v === 'string') { const o = lies(v); z[k] = o === null ? zahm(v) : JSON.stringify(zahmTief(o, true)) }
      if (fsimGut(z)) {
        const g = lies(z[FH]); delete g.teacher; g.name = typeof g.name === 'string' ? g.name.replace(/[<>]/g, '').slice(0, 24) : '';
        for (const x of ['progs', 'hints', 'fails', 'seen']) if (g[x] !== undefined && !obj(g[x])) delete g[x];
        for (const x of ['done', 'progs']) for (const k in g[x] || {}) if (!obj(g[x][k])) delete g[x][k];
        z[FH] = JSON.stringify(g); aus.fsim = z;
      }
    }
    return Object.keys(aus.teile).length || aus.fsim ? aus : { leer: true };
  }

  // ---------- Zusammenfassung für die Anzeige
  const zaehle = (o, was) => Object.keys(obj(o) ? o : {}).filter(k => was.test(k)).length, mz = (n, e, m) => n + ' ' + (n === 1 ? e : m);
  function fasse(teile, fsim) {
    const s = lies((teile.schule || {})['sek1-stand']), m = s && s.missionen, stufen = zaehle(m, /^schule\/e/), missionen = zaehle(m, /^(?!schule\/)/), g = fsim && lies(fsim[FH]), fertig = g ? zaehle(g.done, /./) : 0;
    const zeilen = [];
    if (teile.schule) zeilen.push(['Schulgelände', [stufen && mz(stufen, 'Stufe', 'Stufen') + ' erarbeitet', missionen && mz(missionen, 'Mission', 'Missionen') + ' geschafft'].filter(Boolean).join(', ') || 'angefangen']);
    const rest = TEILE.filter(t => t[0] !== 'schule' && teile[t[0]]).map(t => t[1]);
    if (rest.length) zeilen.push(['Spiele', rest.join(', ')]);
    if (g) zeilen.push(['Factory Sim', mz(fertig, 'Auftrag', 'Aufträge') + ' geschafft' + (g.name ? ', gespielt als ' + g.name : '')]);
    return { zeilen, n: stufen + missionen + fertig, name: g && g.name, namen: Object.keys(teile).concat(fsim ? 'fsim' : []) };
  }
  const fasseHier = () => { const p = packe(); return fasse(p.teile, p.factorySim && p.factorySim.daten) };

  // ---------- Voriger Stand: liegt in IndexedDB, weil localStorage nur rund 5 MB fasst
  const db = (art, tun) => new Promise((gut, schlecht) => {
    const o = indexedDB.open('schichtwechsel', 1); o.onupgradeneeded = () => o.result.createObjectStore('stand'); o.onerror = o.onblocked = () => schlecht(o.error || Error('gesperrt'));
    o.onsuccess = () => { try { const t = o.result.transaction('stand', art), r = tun(t.objectStore('stand')); t.oncomplete = () => { o.result.close(); gut(r.result) }; t.onerror = t.onabort = () => { o.result.close(); schlecht(t.error) } } catch (e) { schlecht(e) } };
  });
  const vorher = () => db('readonly', s => s.get('vorher')).catch(() => null);

  // ---------- Einspielen
  // Ersetzt wird je Spiel: Was die Datei nicht enthält, bleibt auf dem Gerät, wie es ist. neu: Schlüssel → Text, null = löschen
  function plan(d) {
    const neu = {};
    for (const [id, z] of Object.entries(d.teile)) { for (const k of alle()) if (teilVon(k) === id) neu[k] = null; Object.assign(neu, z) }
    if (d.fsim) { for (const k of alle()) if (fsimDarf(k)) neu[k] = null; Object.assign(neu, d.fsim) }
    const mische = (k, tun) => { const alt = lies(roh(k)); if (!(k in neu) || !obj(alt)) return; const o = lies(neu[k]) || {}; tun(o, alt); neu[k] = JSON.stringify(o) };
    mische('sek1-schule-v1', (o, alt) => { for (const f of alt.bg ? LEHR.concat(GANG) : LEHR) if (f in alt) o[f] = alt[f]; else delete o[f] });
    mische('sek1-stand', (o, alt) => { for (const f of ['pinHash', 'zeichen']) if (alt[f]) o[f] = alt[f]; if (alt.profilFest) { o.profilFest = true; o.profil = alt.profil } });
    return neu;
  }
  // Schreibt alles oder nichts. Danach dürfen offene Spiele nichts mehr speichern, sonst legt das laufende Spiel beim Neuladen seinen alten Stand wieder darüber.
  // Andere Tabs sehen Änderungen am Speicher erst einen Moment später (gemessen: die Nachricht kann den letzten Schlüssel überholen). Darum erst „halt“, kurz warten, nachsehen, ob noch alles stimmt, dann „neu“.
  async function schreibe(neu) {
    const alt = {}; for (const k in neu) alt[k] = roh(k);
    const setze = o => { for (const k in o) if (o[k] === null) LS().removeItem(k); for (const k in o) if (o[k] !== null) LS().setItem(k, o[k]) };
    try { setze(neu) } catch (e) { try { for (const k in neu) LS().removeItem(k); setze(alt) } catch (f) { } throw e }
    try { sessionStorage.removeItem('sek1-hemer-vor'); sessionStorage.setItem('studio-geladen', '1') } catch (e) { } // angefangener Ausflug nach Hemer
    const P = window.Storage && window.Storage.prototype, setzen = P.setItem, weg = P.removeItem; stumm(window);
    if (funk) funk.postMessage('halt');
    for (let i = 0; i < 3; i++) {
      await new Promise(f => setTimeout(f, 250));
      const falsch = Object.keys(neu).filter(k => roh(k) !== neu[k]); if (!falsch.length) break;
      try { for (const k of falsch) neu[k] === null ? weg.call(LS(), k) : setzen.call(LS(), k, neu[k]) } catch (e) { } // ein anderer Tab hat dazwischen gespeichert
    }
    if (funk) funk.postMessage('neu');
    location.reload();
  }
  function stumm(w) {
    try { const P = w.Storage.prototype, L = w.localStorage; for (const f of ['setItem', 'removeItem', 'clear']) { const echt = P[f]; P[f] = function (...a) { if (this !== L) return echt.apply(this, a) } } } catch (e) { }
    try { for (let i = 0; i < w.frames.length; i++) stumm(w.frames[i]) } catch (e) { }
  }
  // Andere offene Tabs mit dem Spiel laden den neuen Stand gleich mit
  let funk = null; try { funk = new window.BroadcastChannel('schichtwechsel-stand'); funk.onmessage = e => { stumm(window); if (e.data === 'neu') location.reload() } } catch (e) { }
  async function spieleEin(neu, ohneRueckweg) {
    const alt = {}; for (const k in neu) alt[k] = roh(k);
    if (!ohneRueckweg) try { await db('readwrite', s => s.put({ zeit: Date.now(), alt }, 'vorher')) } catch (e) { return 'rueckweg' }
    try { await schreibe(neu) } catch (e) { return 'voll' }
    return '';
  }

  // ---------- Datei speichern
  const zwei = n => String(n).padStart(2, '0'), tag = z => { const d = new Date(z); return d.getFullYear() + '-' + zwei(d.getMonth() + 1) + '-' + zwei(d.getDate()) };
  async function speichere() {
    const text = JSON.stringify(packe()), name = 'HoenneLab-School-Sim-' + tag(Date.now()) + '.json';
    if (window.showSaveFilePicker) try {
      const h = await showSaveFilePicker({ id: 'schichtwechsel', startIn: 'desktop', suggestedName: name, types: [{ description: 'Spielstand HönneLab: School Sim', accept: { 'application/json': ['.json'] } }] });
      const w = await h.createWritable(); await w.write(text); await w.close(); merke(); return 'Gespeichert als „' + h.name + '“.';
    } catch (e) { if (e.name === 'AbortError') return ''; } // sonst als Download, zum Beispiel in einem fremden Rahmen
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
    merke(); return '„' + name + '“ liegt jetzt bei deinen Downloads.';
  }

  // ---------- Erinnerung: selten. Erst nach acht neuen Stufen, Missionen oder Aufträgen, dann höchstens alle sieben Tage
  const marke = () => { const m = lies(roh(MARKE)); return obj(m) ? m : { zeit: 0, n: 0, ruhe: 0 } }, merkeDir = m => { try { LS().setItem(MARKE, JSON.stringify(m)) } catch (e) { } };
  function merke() { merkeDir({ zeit: Date.now(), n: fasseHier().n, ruhe: Date.now() + 7 * TAG }) }
  const faellig = () => { const m = marke(); return Date.now() > (m.ruhe || 0) && fasseHier().n - (m.n || 0) >= 8 };

  // ---------- Fenster
  const CSS = `#spFenster{box-sizing:border-box;width:min(560px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 24px);margin:auto;padding:0;border:1px solid #35495a;border-radius:14px;background:#12202b;color:#eef3f6;font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:left;overflow:hidden}
#spFenster[open]{display:flex;flex-direction:column}#spFenster::backdrop{background:#0b141bcc}#spFenster *{box-sizing:border-box}
#spFenster .spInh{display:block;padding:20px 20px 4px;overflow:auto;min-height:0}#spFenster h2{margin:0 0 8px;font-size:21px;font-weight:700;line-height:1.25;color:#eef3f6}#spFenster p{margin:0 0 12px;color:#a9bac6}#spFenster p.spWarn{color:#ffd595}#spFenster p.spGut{color:#9be3b0}
#spFenster dl{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:0 0 12px;padding:10px 14px;border-radius:10px;background:#1b2e3c}#spFenster dt{font-weight:650}#spFenster dd{margin:0;overflow-wrap:anywhere}
#spFenster .spKn{flex:none;display:flex;flex-wrap:wrap;gap:10px;padding:10px 20px 18px}#spFenster button{min-height:44px;padding:0 16px;border:1px solid #35495a;border-radius:10px;background:#1b2e3c;color:#eef3f6;font:inherit;font-weight:650;cursor:pointer}
#spFenster button.spHaupt{background:#ffb84d;border-color:#ffb84d;color:#1d1503}#spFenster button:hover{border-color:#ffb84d}#spFenster button:focus-visible{outline:2px solid #eef3f6;outline-offset:2px}#spFenster button:disabled{opacity:.5;cursor:default}
#spRuf{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99;max-width:calc(100vw - 32px);padding:10px 18px;border-radius:10px;background:#12202b;border:1px solid #9be3b0;color:#eef3f6;font:600 15px/1.35 system-ui,sans-serif;pointer-events:none}`;
  let fenster = null, weiter = null;
  // teile: [Art, Text] mit h2, p, warn, gut oder ['dl', [[Name, Wert], …]]. knoepfe: [Text, Funktion, 'haupt'?]. Alles als Text, nie als HTML.
  function zeige(teile, knoepfe) {
    if (!document.getElementById('spStil')) document.head.appendChild(Object.assign(document.createElement('style'), { id: 'spStil', textContent: CSS }));
    if (!fenster) {
      weiter = api.halt ? api.halt() : null;
      fenster = document.createElement('dialog'); fenster.id = 'spFenster'; fenster.className = 'fr-dlg'; // fr-dlg: Im Schulgelände ruht damit die Tastatur des Spiels
      for (const a of ['keydown', 'keyup', 'pointerdown', 'wheel']) fenster.addEventListener(a, e => e.stopPropagation());
      fenster.addEventListener('close', () => { fenster.remove(); fenster = null; const w = weiter; weiter = null; if (w) w() });
      document.body.appendChild(fenster);
    }
    const inh = document.createElement('div'), kn = document.createElement('div'); inh.className = 'spInh'; kn.className = 'spKn';
    for (const [art, t] of teile) {
      const e = document.createElement(art === 'h2' || art === 'dl' ? art : 'p'); if (art === 'warn') e.className = 'spWarn'; if (art === 'gut') { e.className = 'spGut'; e.setAttribute('role', 'status') }
      if (art === 'dl') for (const [a, b] of t) e.append(Object.assign(document.createElement('dt'), { textContent: a }), Object.assign(document.createElement('dd'), { textContent: b })); else e.textContent = t;
      if (art === 'h2') { e.id = 'spTitel'; fenster.setAttribute('aria-labelledby', 'spTitel') }
      inh.appendChild(e);
    }
    for (const [t, tun, haupt] of knoepfe) { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: t, onclick: tun }); if (haupt) b.className = 'spHaupt'; kn.appendChild(b) }
    fenster.replaceChildren(inh, kn); if (!fenster.open) fenster.showModal(); (kn.querySelector('.spHaupt') || kn.firstChild).focus();
  }
  const zu = () => fenster && fenster.close(), wann = z => z ? new Date(z).toLocaleString('de-DE', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' Uhr' : 'unbekannt';
  async function oeffne(meldung) {
    const m = marke(); if (!(m.ruhe > Date.now() + 6 * TAG)) merkeDir({ ...m, ruhe: Date.now() + 7 * TAG }); // gesehen
    const hier = fasseHier(), v = await vorher(), T = [['h2', '💾 Spielstand']];
    if (typeof meldung === 'string' && meldung) T.push(['gut', '✓ ' + meldung]);
    T.push(['p', 'Dein Fortschritt liegt nur in diesem Browser. Als Datei kannst du ihn aufheben und auf einem anderen Gerät weiterspielen.']);
    if (hier.zeilen.length) T.push(['dl', hier.zeilen]); else T.push(['p', 'Hier ist noch nichts gespeichert. Hast du eine Datei, kannst du sie laden.']);
    if (hier.name) T.push(['p', 'Dein Spielername aus Factory Sim steht mit in der Datei.']);
    const K = []; if (hier.zeilen.length) K.push(['Speichern unter …', async e => { const b = e.currentTarget; b.disabled = true; const t = await speichere(); if (fenster) t ? oeffne(t) : b.disabled = false }, 1]);
    K.push(['Datei laden …', waehle, !hier.zeilen.length]); if (v) K.push(['Vorigen Stand zurückholen', () => zurueck(v)]); K.push(['Schließen', zu]);
    zeige(T, K);
  }
  function waehle() {
    const e = Object.assign(document.createElement('input'), { type: 'file', accept: '.json,application/json' }); // Datei wird nur hier im Browser gelesen, nichts wird hochgeladen
    e.onchange = async () => { const f = e.files[0]; if (!f) return; let t = ''; if (f.size <= MAX) try { t = await f.text() } catch (x) { } ansehen(pruefe(t), f.name) }; e.click();
  }
  function ansehen(d, name) {
    if (!d || d.neuer || d.leer) return zeige([['h2', 'Diese Datei passt nicht'], ['p', d && d.neuer ? 'Sie stammt aus einer neueren Fassung des Spiels. Lade die Seite neu und versuch es noch einmal.' : d ? 'In „' + name + '“ ist kein Spielstand enthalten.' : '„' + name + '“ ist kein Spielstand von „HönneLab: School Sim“ oder beschädigt. Gesucht ist eine Datei wie HoenneLab-School-Sim-2026-12-24.json.'], ['p', 'An deinem Stand hat sich nichts geändert.']], [['Andere Datei …', waehle, 1], ['Zurück', oeffne]]);
    const neu = fasse(d.teile, d.fsim), p = packe(), hierT = p.teile, hierF = p.factorySim && p.factorySim.daten, name2 = id => id === 'fsim' ? 'Factory Sim' : TEILE.find(t => t[0] === id)[1];
    const betroffen = fasse(Object.fromEntries(Object.entries(hierT).filter(([k]) => d.teile[k])), d.fsim ? hierF : null), bleibt = fasse(hierT, hierF).namen.filter(x => !neu.namen.includes(x)).map(name2);
    const T = [['h2', 'Diesen Spielstand laden?'], ['p', 'Gespeichert: ' + wann(d.zeit)], ['dl', neu.zeilen]];
    if (betroffen.namen.length) { T.push([betroffen.n > neu.n ? 'warn' : 'p', (betroffen.n > neu.n ? 'Achtung, auf diesem Gerät bist du weiter als in der Datei. ' : '') + 'Dein jetziger Stand in diesen Spielen wird ersetzt. Du kannst ihn danach hier zurückholen.']) }
    if (bleibt.length) T.push(['p', 'Nicht in der Datei und deshalb unverändert: ' + bleibt.join(', ') + '.']);
    if (d.fsim) T.push(['p', 'Ist Factory Sim noch in einem anderen Tab offen? Dann schließe ihn vorher, sonst überschreibt er den geladenen Stand.']);
    zeige(T, [['Laden', () => los(plan(d)), 1], ['Abbrechen', oeffne]]);
  }
  function zurueck(v) {
    zeige([['h2', 'Vorigen Stand zurückholen?'], ['p', 'Das ist der Stand, den du am ' + wann(v.zeit) + ' durch Laden ersetzt hast. Der jetzige Stand wird dafür aufgehoben, du kannst also wieder tauschen.']], [['Zurückholen', () => los(v.alt), 1], ['Abbrechen', oeffne]]);
  }
  async function los(neu, trotzdem) {
    fenster.querySelectorAll('button').forEach(b => { b.disabled = true });
    const f = await spieleEin(neu, trotzdem); if (!f) return;
    if (f === 'rueckweg') zeige([['h2', 'Kein Weg zurück'], ['warn', 'Dieser Browser kann deinen jetzigen Stand nicht aufheben. Speichere ihn vorher als Datei, wenn du ihn behalten willst.']], [['Erst speichern', oeffne, 1], ['Trotzdem laden', () => los(neu, true)], ['Abbrechen', zu]]);
    else zeige([['h2', 'Das hat nicht geklappt'], ['p', 'Der Speicher dieses Browsers ist voll oder gesperrt. Dein bisheriger Stand ist unverändert.']], [['Schließen', zu, 1]]);
  }
  // Nach dem Laden einmal Bescheid sagen
  addEventListener('DOMContentLoaded', () => { try { if (parent !== window && parent.SEK1_SPEICHER) return } catch (e) { } // die Seite außen herum meldet es
    try { if (!sessionStorage.getItem('studio-geladen')) return; sessionStorage.removeItem('studio-geladen') } catch (e) { return }
    if (!document.getElementById('spStil')) document.head.appendChild(Object.assign(document.createElement('style'), { id: 'spStil', textContent: CSS }));
    const r = Object.assign(document.createElement('div'), { id: 'spRuf', textContent: '✓ Spielstand geladen' }); r.setAttribute('role', 'status'); document.body.appendChild(r); setTimeout(() => r.remove(), 6000) });
  // halt: Die Spielseite trägt hier eine Funktion ein, die das laufende Spiel anhält und die Funktion zum Weiterspielen liefert.
  const api = { oeffne: () => { if (!fenster) oeffne() }, faellig, packe, pruefe, plan, bekannt: k => !!teilVon(k) || passt(k, BLEIBT), TEILE, halt: null };
  return api;
})();
