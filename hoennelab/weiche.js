// „Die Weiche“: kleines Spiel der Zwischenstation. Ein paar Beispiele passen zu mehreren Regeln. Mit Probewagen findet man heraus, welche stimmt, danach fährt die Automatik allein nach der gewählten Regel.
// Gleisbild oben (#gleis), Bedienung in #fSpiel (index.html). Ohne Spiel rollen leere Wagen durch. Fortschritt: localStorage hoennelab-weiche.
window.WEICHE = (() => {
  const $ = i => document.getElementById(i), N = 24, ALLE = Array.from({ length: N }, (_, i) => i + 1), NS = 'http://www.w3.org/2000/svg', RUHIG = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const quad = n => Number.isInteger(Math.sqrt(n)), prim = n => n > 1 && ![2, 3, 4].some(t => t < n && n % t === 0);
  const g = n => n % 2 === 0, z = n => n > 10;
  // start: bekannte Wagen. regeln: [Text nach „wenn seine Zahl“, Prüfung]. wahr: Nummer der richtigen Regel. Alle Regeln passen zu start. lehre: Satz nach dem Erfolg.
  const STUFEN = [
    { start: [1, 3, 4, 8, 12], proben: 3, regeln: [['durch 4 teilbar ist', n => n % 4 === 0], ['gerade ist', g], ['größer als 3 ist', n => n > 3]], wahr: 1,
      auf: 'Jeder Wagen trägt eine Zahl, und die entscheidet über das Gleis. Gelbe Wagen fuhren gestern zur Schule, blaue zum Werk. Tipp auf eine weiße Zahl und schick einen Probewagen.', tipp: 'Such eine Zahl, bei der sich die drei Regeln nicht einig sind.', lehre: 'Alle drei Regeln passten zu den Wagen von gestern. Entschieden hat erst eine Zahl, bei der sie sich widersprechen.' },
    { start: [5, 7, 12, 18], proben: 2, regeln: [['durch 6 teilbar ist', n => n % 6 === 0], ['gerade ist', g], ['durch 3 teilbar ist', n => n % 3 === 0]], wahr: 2,
      auf: 'Neuer Fahrplan, neue Regel. Diesmal hast du nur zwei Probewagen.', tipp: 'Eine Zahl, auf die alle drei Regeln zutreffen, verrät dir nichts. Nimm eine, auf die nur eine davon zutrifft.', lehre: 'Ein passender Wagen beweist noch keine Regel. Ein einziger unpassender widerlegt sie.' },
    { start: [5, 20], proben: 4, grenze: 13, auf: 'Ab einer bestimmten Zahl geht es zur Schule. Irgendwo zwischen 5 und 20 liegt die Grenze. Vier Probewagen genügen.', tipp: 'Schick den Wagen aus der Mitte des Bereichs, über den du noch nichts weißt.', lehre: 'Jeder Wagen aus der Mitte halbiert den Bereich. So reichen vier Proben für bis zu 16 Möglichkeiten.' },
    { start: [4, 6, 10, 16], proben: 2, regeln: [['durch 4 teilbar ist', n => n % 4 === 0], ['eine Quadratzahl ist (1, 4, 9 …)', quad], ['durch Verdoppeln entsteht (1, 2, 4, 8 …)', n => Number.isInteger(Math.log2(n))]], wahr: 1,
      auf: '4 und 16 fuhren zur Schule. Was haben die beiden gemeinsam? Mehr, als man denkt.', tipp: 'Nimm Zahlen, die nur zu einer der drei Regeln passen.', lehre: '4 und 16 erfüllen alle drei Regeln zugleich. Wer der ersten Idee glaubt, merkt das nie.' },
    { start: [3, 7], proben: 2, regeln: [['gerade und größer als 10 ist', n => g(n) && z(n)], ['gerade oder größer als 10 ist, auch beides', n => g(n) || z(n)], ['entweder gerade oder größer als 10 ist, nicht beides', n => g(n) !== z(n)]], wahr: 2,
      auf: 'Zwei Merkmale zählen jetzt zusammen: gerade und größer als 10. Gestern fuhren nur zwei Wagen, beide zum Werk.', tipp: 'Denk an vier Sorten: keins der Merkmale, nur das eine, nur das andere, beide. Welche Sorte kennst du schon?', lehre: '„Oder“ schließt in der Mathematik „beides“ mit ein. „Entweder, oder“ ist eine eigene Regel.' },
    { start: [4, 6, 9, 10], proben: 2, regeln: [['beim Teilen durch 6 den Rest 4 lässt', n => n % 6 === 4], ['gerade, aber nicht durch 3 teilbar ist', n => g(n) && n % 3 !== 0], ['beim Teilen durch 3 den Rest 1 lässt', n => n % 3 === 1]], wahr: 2,
      auf: 'Die letzte Regel hat es in sich. Zwei Probewagen.', tipp: 'Prüf für 7 und für 8, was jede der drei Regeln sagt.', lehre: 'Jede dritte Zahl: 1, 4, 7, 10. Solche Takte stecken in Fahrplänen und in Maschinen.' },
  ];
  const VORRAT = [['gerade ist', g], ['ungerade ist', n => !g(n)], ['durch 3 teilbar ist', n => n % 3 === 0], ['durch 4 teilbar ist', n => n % 4 === 0], ['durch 5 teilbar ist', n => n % 5 === 0], ['durch 6 teilbar ist', n => n % 6 === 0], ['eine Quadratzahl ist (1, 4, 9 …)', quad], ['eine Primzahl ist (2, 3, 5 …)', prim], ['größer als 12 ist', n => n > 12], ['kleiner als 10 ist', n => n < 10], ['beim Teilen durch 4 den Rest 1 lässt', n => n % 4 === 1], ['beim Teilen durch 3 den Rest 2 lässt', n => n % 3 === 2], ['eine 1 als Ziffer hat', n => String(n).includes('1')], ['ein Teiler von 24 ist', n => 24 % n === 0], ['gerade und größer als 10 ist', n => g(n) && z(n)], ['durch 2 oder durch 3 teilbar ist', n => g(n) || n % 3 === 0]];
  const misch = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]] } return l };
  function zufall() {
    for (; ;) { const regeln = misch(VORRAT).slice(0, 3), ja = ALLE.filter(n => regeln.every(r => r[1](n))), nein = ALLE.filter(n => regeln.every(r => !r[1](n)));
      if (ja.length < 2 || nein.length < 2 || [[0, 1], [0, 2], [1, 2]].some(([a, b]) => ALLE.filter(n => regeln[a][1](n) !== regeln[b][1](n)).length < 2)) continue;
      return { start: [...misch(ja).slice(0, 2), ...misch(nein).slice(0, 2)], proben: 2, regeln, wahr: Math.floor(Math.random() * 3), auf: 'Neue Wagen, neue Regel. Zwei Probewagen.', tipp: 'Such eine Zahl, bei der sich die Regeln nicht einig sind.', lehre: 'Die Regel sitzt.' } }
  }

  // ---------- Gleisbild
  const svg = $('gleis'); let B, H, weg = {}, zunge, ebene, seite = 'S';
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e };
  function zeichne() {
    B = svg.clientWidth; H = svg.clientHeight; if (!B) return; svg.setAttribute('viewBox', `0 0 ${B} ${H}`); svg.replaceChildren();
    const m = B / 2, y = Math.max(58, H * .46), r = Math.min((H - y) * .95, 90), zug = v => `M${m} ${H + 30}V${y + r}C${m} ${y + r * .35} ${m + v * r * .35} ${y} ${m + v * r} ${y}H${v < 0 ? -40 : B + 40}`, D = { S: zug(-1), W: zug(1) };
    for (const [f, w, d] of [['#cdd5dc', 30, '5 9'], ['#14202c', 16], ['#fff', 9]]) for (const s of ['S', 'W']) el('path', { d: D[s], fill: 'none', stroke: f, 'stroke-width': w, ...(d ? { 'stroke-dasharray': d } : {}) }, svg);
    zunge = el('path', { fill: 'none', 'stroke-width': 9 }, svg); for (const s of ['S', 'W']) weg[s] = el('path', { d: D[s], fill: 'none' }, svg);
    for (const [s, x, a, t, f, c] of [['S', 14, 'start', '← Schule', '#f2b705', '#14202c'], ['W', B - 14, 'end', 'Werk →', '#0b6bcb', '#fff']]) { const b = 92, l = a === 'start' ? x : x - b; el('rect', { x: l, y: y - 54, width: b, height: 30, rx: 4, fill: f }, svg); const e = el('text', { x: l + b / 2, y: y - 33, 'text-anchor': 'middle', 'font-size': 18, fill: c }, svg); e.textContent = t }
    ebene = el('g', {}, svg); stelle(seite);
  }
  function stelle(s) { seite = s; if (!zunge) return; zunge.setAttribute('d', weg[s].getAttribute('d')); zunge.setAttribute('stroke', s === 'S' ? '#f2b705' : '#0b6bcb') }
  const FARBE = { S: ['#f2b705', '#14202c'], W: ['#0b6bcb', '#fff'], '': ['#fff', '#14202c'] };
  function wagen(zahl) { const e = el('g', {}, ebene); el('rect', { x: -25, y: -17, width: 50, height: 34, rx: 7, stroke: '#14202c', 'stroke-width': 3 }, e); if (zahl) el('text', { y: 8, 'text-anchor': 'middle', 'font-size': 23 }, e).textContent = zahl; e.farbe = s => { e.firstChild.setAttribute('fill', FARBE[s][0]); if (zahl) e.lastChild.setAttribute('fill', FARBE[s][1]) }; e.farbe(''); return e }
  const warte = ms => new Promise(f => setTimeout(f, ms));
  // Ein Wagen fährt nach s. echt: Farbe, die er hinter der Weiche zeigt. bis: Anteil der Strecke (1 = hinaus)
  async function fahre(zahl, s, ms, echt, bis = 1) {
    if (!B) return; stelle(s); const e = wagen(zahl), p = weg[s], L = p.getTotalLength(), setz = a => { const q = p.getPointAtLength(L * a); e.setAttribute('transform', `translate(${q.x} ${q.y})`); if (a > .45) e.farbe(echt) };
    if (RUHIG) { setz(Math.min(bis, .7)); await warte(ms * .6) } else await new Promise(fertig => { const t0 = performance.now(), f = t => { const a = Math.min(1, Math.max(0, (t - t0) / ms)); setz(bis * (a < .5 ? 2 * a * a : 1 - 2 * (1 - a) * (1 - a))); a < 1 && e.isConnected ? requestAnimationFrame(f) : fertig() }; setz(0); requestAnimationFrame(f); setTimeout(fertig, ms + 1500) });
    if (bis === 1) e.remove(); return e;
  }
  let leer = 0; // Nummer des Leerlaufs, damit nie zwei zugleich laufen
  async function leerlauf() { const ich = ++leer; if (RUHIG) return; for (let i = 0; ich === leer; i++) { if (!document.hidden) await fahre('', i % 2 ? 'W' : 'S', 2600, i % 2 ? 'W' : 'S'); await warte(700) } }

  // ---------- Spiel
  let T, nr = 0, bekannt, proben, wahl, raus, stoer, beschaeftigt = false, runde = 0, falsch = 0, tippAn = false;
  let S = { bis: 0, lampen: [] }; try { const x = JSON.parse(localStorage.getItem('hoennelab-weiche')); if (x && x.lampen) S = x } catch (e) { }
  const sichere = () => { try { localStorage.setItem('hoennelab-weiche', JSON.stringify(S)) } catch (e) { } };
  const wahr = n => T.grenze ? n > T.grenze : T.regeln[T.wahr][1](n), nach = n => wahr(n) ? 'S' : 'W', ort = s => s === 'S' ? 'zur Schule' : 'zum Werk';
  const sag = (t, rot) => { $('sagt').textContent = t; $('sagt').classList.toggle('stoer', !!rot) };
  function male() {
    $('sKopf').textContent = nr < STUFEN.length ? `Regel ${nr + 1} von ${STUFEN.length}` : 'Zufällige Regel';
    $('lampen').replaceChildren(...STUFEN.map((_, i) => { const e = document.createElement('i'); e.className = S.lampen[i] || ''; return e })); $('lampen').setAttribute('aria-label', `${S.lampen.filter(Boolean).length} von ${STUFEN.length} Regeln gefunden`);
    $('zahlen').className = proben ? '' : 'leer';
    for (const b of $('zahlen').children) { const n = +b.dataset.n, s = bekannt.get(n); b.className = (s || '') + (n === falsch ? ' falsch' : ''); b.disabled = beschaeftigt || !!s || !proben; b.setAttribute('aria-label', s ? `${n}, fährt ${ort(s)}` : `${n}, Probewagen schicken`) }
    if (T.grenze) $('regeln').querySelector('b').textContent = wahl; for (const b of $('regeln').querySelectorAll('button')) { const r = b.dataset.r; if (r !== undefined) { b.setAttribute('aria-pressed', +r === wahl); b.classList.toggle('raus', raus.has(+r)); b.disabled = beschaeftigt || raus.has(+r) } else b.disabled = beschaeftigt }
    $('bAuto').disabled = beschaeftigt || wahl === null; $('bTipp').disabled = beschaeftigt || tippAn;
  }
  function knopf(t, f, k = '') { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.className = k; b.onclick = f; return b }
  function lade(i) {
    runde++; nr = i; T = STUFEN[i] || zufall(); bekannt = new Map(T.start.map(n => [n, nach(n)])); proben = T.proben; wahl = T.grenze ? 10 : null; raus = new Set(); stoer = 0; falsch = 0; tippAn = false; beschaeftigt = false; ebene && ebene.replaceChildren();
    $('brett').hidden = false; $('nachher').hidden = true;
    $('zahlen').replaceChildren(...ALLE.map(n => { const b = knopf(n, () => probe(n)); b.dataset.n = n; return b }));
    if (T.grenze) { const d = document.createElement('div'); d.className = 'stell'; const um = v => () => { wahl = Math.max(1, Math.min(N - 1, wahl + v)); male() }, m = knopf('−', um(-1)), p = knopf('+', um(1)); m.setAttribute('aria-label', 'Grenze kleiner'); p.setAttribute('aria-label', 'Grenze größer'); const b = document.createElement('b'), a = document.createElement('span'), e = document.createElement('span'); b.setAttribute('aria-live', 'polite'); a.textContent = 'größer als'; e.textContent = 'ist'; d.append(a, m, b, p, e); $('regeln').replaceChildren(d) }
    else $('regeln').replaceChildren(...T.regeln.map((r, k) => { const b = knopf(r[0], () => { wahl = k; male() }); b.dataset.r = k; return b }));
    sag(T.auf); male();
  }
  const rest = () => proben === 0 ? 'Kein Probewagen mehr. Wähl jetzt die Regel.' : proben === 1 ? 'Noch ein Probewagen.' : `Noch ${proben} Probewagen.`;
  async function probe(n) {
    if (beschaeftigt || !proben || bekannt.has(n)) return; const ich = runde, s = nach(n); beschaeftigt = true; proben--; falsch = 0; ebene.replaceChildren(); male(); sag(`Probewagen ${n} ist unterwegs.`);
    await fahre(n, s, 1100, s); if (ich !== runde) return; bekannt.set(n, s); beschaeftigt = false; sag(`Wagen ${n} fährt ${ort(s)}. ${rest()}`); male();
  }
  // Fahrplan der Automatik: zwei einfache Wagen, dann für jede falsche Regel mindestens einer, der sie entlarvt
  function plan(regel) {
    const gleich = misch(ALLE.filter(n => T.grenze ? Math.abs(n - T.grenze) > 5 : T.regeln.every(r => r[1](n) === wahr(n)))).slice(0, 2);
    const haken = T.grenze ? [T.grenze, T.grenze + 1] : T.regeln.filter((_, i) => i !== T.wahr).map(r => misch(ALLE.filter(n => r[1](n) !== wahr(n)))[0]);
    const l = [...new Set([...gleich, ...misch([...haken, ...misch(ALLE.filter(n => !gleich.includes(n) && !haken.includes(n))).slice(0, 3)])])]; return l.map(n => [n, regel(n) ? 'S' : 'W']);
  }
  async function auto() {
    if (beschaeftigt || wahl === null) return; const ich = runde, regel = T.grenze ? n => n > wahl : T.regeln[wahl][1], text = T.grenze ? `größer als ${wahl} ist` : T.regeln[wahl][0], l = plan(regel); beschaeftigt = true; falsch = 0; ebene.replaceChildren(); male(); sag('Die Automatik fährt jetzt allein nach deiner Regel.');
    let ms = 900; for (const [n, s] of l) {
      const gut = nach(n) === s; await fahre(n, s, ms, nach(n), gut ? 1 : .78); if (ich !== runde) return;
      bekannt.set(n, nach(n)); ms = Math.max(420, ms * .86);
      if (!gut) { stoer++; falsch = n; beschaeftigt = false; if (!T.grenze) { raus.add(wahl); wahl = null } sag(`Störung. Wagen ${n} steht ${s === 'S' ? 'an der Schule' : 'am Werk'}, gehört aber ${ort(nach(n))}. Die Regel „${text}“ stimmt also nicht.`, true); male(); return }
      male();
    }
    beschaeftigt = false; if (nr < STUFEN.length) { if (S.lampen[nr] !== 'gut') S.lampen[nr] = stoer ? 'spaet' : 'gut'; S.bis = Math.max(S.bis, nr + 1); sichere() } geschafft(l.length);
  }
  function geschafft(k) {
    male(); $('brett').hidden = true; const d = $('nachher'); d.hidden = false; d.style.cssText = 'display:grid;gap:14px'; const ende = nr === STUFEN.length - 1, frei = nr >= STUFEN.length;
    sag(`${k} Wagen, ${stoer ? 'am Ende alle richtig' : 'keine Störung'}. ${T.lehre}`);
    const tun = document.createElement('div'); tun.className = 'tun'; const p = document.createElement('p');
    if (!ende && !frei) { const b = knopf('Nächste Regel', () => { lade(nr + 1); $('sKopf').focus() }, 'voll'); tun.append(b); d.replaceChildren(tun); b.focus(); return }
    p.textContent = 'Hat dir eher das Knobeln an der Regel gefallen? Dann passt die Schule. Eher, dass danach alles von allein läuft? Dann passt das Werk.';
    const w = document.createElement('div'); w.className = 'wahl'; for (const [t, id, c] of [['Zur Schule', 'schule', 's'], ['Zum Werk', 'werk', 'w']]) { const a = document.createElement('a'); a.className = 'b ' + c; a.textContent = t; a.href = document.querySelector('#' + id + ' .haupt').href; w.append(a) }
    tun.append(knopf('Noch eine Regel', () => { lade(STUFEN.length); $('sKopf').focus() })); if (ende || S.lampen.some(x => x === 'spaet')) tun.append(knopf('Von vorn', () => { S = { bis: 0, lampen: [] }; sichere(); lade(0) })); d.replaceChildren(p, w, tun); w.firstChild.focus({ preventScroll: true });
  }
  $('bAuto').onclick = auto; $('bTipp').onclick = () => { tippAn = true; sag('Tipp: ' + T.tipp); male() };
  new ResizeObserver(zeichne).observe(svg); zeichne(); leerlauf();
  return { start() { leer++; lade(Math.min(S.bis, STUFEN.length)); $('sKopf').focus() }, halt() { runde++; ebene.replaceChildren(); leerlauf() }, STUFEN, VORRAT, zufall, stand: () => ({ nr, T, bekannt, proben, wahl }) };
})();
