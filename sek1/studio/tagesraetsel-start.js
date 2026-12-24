// Erzeugt von sek1-tagesraetsel/quelle/bau.py, nicht von Hand ändern
// ================= TAG 1.0 · Tageswechsel, Nachholen, Ergebnis verschicken =================
// Gemeinsamer Baustein für Rätsel des Tages, Schach und Viererlei (Hannes 24.12.2026). Ohne Netz, ohne Konto. Anleitung: LIESMICH.md daneben.
// Ein Tag ist immer der Text 'JJJJ-MM-TT' und gilt nach der Uhr in Deutschland, egal wo das Gerät steht.
window.TAG = (() => {
  'use strict';
  const TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'], MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const zwei = n => String(n).padStart(2, '0'), text = z => { const d = new Date(z); return d.getUTCFullYear() + '-' + zwei(d.getUTCMonth() + 1) + '-' + zwei(d.getUTCDate()) };
  const zahl = d => Date.UTC(+d.slice(0, 4), d.slice(5, 7) - 1, +d.slice(8, 10));
  let uhr = null; try { uhr = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }) } catch (e) { }
  // Der heutige Tag in Deutschland. jetzt: nur für Prüfungen
  function heute(jetzt = Date.now()) {
    if (uhr && uhr.formatToParts) { const t = {}; for (const p of uhr.formatToParts(jetzt)) t[p.type] = p.value; return t.year + '-' + t.month + '-' + t.day }
    const d = new Date(jetzt); return d.getFullYear() + '-' + zwei(d.getMonth() + 1) + '-' + zwei(d.getDate());
  }
  const echt = d => /^\d{4}-\d\d-\d\d$/.test(d || '') && text(zahl(d)) === d;
  const plus = (d, n) => text(zahl(d) + n * 864e5), abstand = (von, bis) => Math.round((zahl(bis) - zahl(von)) / 864e5);
  const wtag = d => new Date(zahl(d)).getUTCDay(), wochentag = d => TAGE[wtag(d)];                    // 0 = Sonntag
  const kurz = d => wochentag(d).slice(0, 2) + ', ' + +d.slice(8) + '.' + +d.slice(5, 7) + '.', lang = d => wochentag(d) + ', ' + +d.slice(8) + '. ' + MONATE[d.slice(5, 7) - 1];
  // Zufall, der auf jedem Gerät gleich ausfällt (nur ganze Zahlen). r = zufall('go 2026-12-24'); r(6) → 0 bis 5
  function zufall(saat) {
    let a = 2166136261; for (const z of String(saat)) a = Math.imul(a ^ z.charCodeAt(0), 16777619) >>> 0;
    return n => { a = a + 0x6D2B79F5 >>> 0; let t = Math.imul(a ^ a >>> 15, a | 1); t = t + Math.imul(t ^ t >>> 7, t | 61) ^ t; return ((t ^ t >>> 14) >>> 0) % n };
  }
  // Welcher Tag steht im Link? spiel.html?s=<Spiel>&tag=2026-12-24 oder #tag=2026-12-24, „&tag“ oder „#tag“ allein = heute. Sonst ''. Die Zukunft bleibt zu.
  function ausAdresse(start) {
    const orte = [location]; try { if (parent !== window && /\/spiel\.html$/.test(parent.location.pathname)) orte.push(parent.location) } catch (e) { }
    for (const o of orte) for (const t of [o.hash.slice(1), o.search.slice(1)]) for (const x of t.split('&')) {
      const m = /^tag(?:=(.*))?$/.exec(x); if (!m) continue;
      const h = heute(); return echt(m[1]) && m[1] <= h && (!start || m[1] >= start) ? m[1] : h;
    }
    return '';
  }
  const link = (spiel, d) => 'https://turingtumble.github.io/werkstatt-trainer/sek1/spiel.html?s=' + spiel + '&tag=' + d;
  // Ruft tun(neuerTag) nach Mitternacht, auch wenn das Gerät geschlafen hat. Bitte nur ein Angebot zeigen, nie eine laufende Stellung wegnehmen.
  function beiWechsel(tun) {
    let alt = heute(); const schau = () => { const n = heute(); if (n !== alt) { alt = n; tun(n) } };
    setInterval(schau, 30000); document.addEventListener('visibilitychange', schau); addEventListener('focus', schau);
  }
  // Verschickt einen Text: am Handy das Teilen-Menü, sonst Zwischenablage. Ergebnis: 'geteilt', 'kopiert', 'abgebrochen' oder 'nein' (dann den Text zum Markieren zeigen)
  async function teile(t) {
    if (navigator.share && matchMedia('(pointer:coarse)').matches) try { await navigator.share({ text: t }); return 'geteilt' } catch (e) { if (e.name === 'AbortError') return 'abgebrochen' }
    try { await navigator.clipboard.writeText(t); return 'kopiert' } catch (e) { }
    const f = document.createElement('textarea'), vorher = document.activeElement; f.value = t; f.style.cssText = 'position:fixed;top:0;left:0;width:2em;height:2em;opacity:0;font-size:16px'; (document.querySelector('dialog[open]') || document.body).append(f); f.select();
    let ok = false; try { ok = document.execCommand('copy') } catch (e) { } f.remove(); if (vorher && vorher.focus) vorher.focus(); return ok ? 'kopiert' : 'nein';
  }
  // ---------- Kalender zum Nachholen. o = { start, tag, stand: d => '' | 'offen' | 'fertig', bild: d => HTML oder '', waehle: d => … }
  // Zählt absichtlich keine Serie: Ausgelassene Tage sehen aus wie jeder andere offene Tag.
  function kalender(wirt, o) {
    if (!document.getElementById('tagStil')) {
      const s = document.createElement('style'); s.id = 'tagStil';
      s.textContent = `.tk{--tk-a:var(--akzent,#ffb84d);display:block;user-select:none;-webkit-user-select:none}.tk-k{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 6px;font-weight:700}
.tk-k button{min-width:44px;min-height:40px}.tk-k button:disabled{opacity:.3}.tk-g{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.tk-g>span{text-align:center;font-size:12px;line-height:16px;opacity:.7}
.tk-g button,.tk-k button{border:1px solid #ffffff2e;border-radius:8px;background:#ffffff12;color:inherit;font:inherit;cursor:pointer}.tk-g button{position:relative;min-height:0;aspect-ratio:1;min-width:0;max-height:var(--tk-h,64px);width:100%;padding:0;overflow:hidden;font-size:15px;font-weight:600}
.tk-g button:hover:enabled,.tk-k button:hover:enabled{border-color:var(--tk-a)}.tk button:focus-visible{outline:2px solid var(--tk-a);outline-offset:1px}.tk-g button:disabled{opacity:.28;cursor:default;background:none}
.tk-g .heute{border:2px solid var(--tk-a)}.tk-g .hier{background:#ffffff30}.tk-g .angefangen::after{content:"";position:absolute;left:50%;bottom:4px;width:6px;height:6px;margin-left:-3px;border-radius:50%;background:var(--tk-a)}
.tk-g .fertig{color:var(--tk-a)}.tk-g .fertig:not(.mitbild)::after{content:"✓";position:absolute;right:4px;bottom:1px;font-size:12px}.tk-g .mitbild svg,.tk-g .mitbild img{position:absolute;inset:0;margin:auto;height:100%;width:100%}.tk-g .mitbild b{position:absolute;left:2px;top:2px;padding:0 4px;border-radius:5px;background:#0009;color:#fff;font-size:11px}`;
      document.head.append(s);
    }
    const h = heute(), start = o.start; let m = (o.tag || h).slice(0, 7);
    const schiebe = n => { const z = new Date(Date.UTC(+m.slice(0, 4), m.slice(5) - 1 + n, 1)); return text(+z).slice(0, 7) };
    (function zeichne(fokus) {
      const erster = m + '-01', leer = (wtag(erster) + 6) % 7, tage = abstand(erster, schiebe(1) + '-01');
      wirt.innerHTML = `<div class="tk"><div class="tk-k"><button type="button" data-n="-1" aria-label="Monat davor"${m <= start.slice(0, 7) ? ' disabled' : ''}>◀</button><span aria-live="polite">${MONATE[m.slice(5) - 1]} ${m.slice(0, 4)}</span><button type="button" data-n="1" aria-label="Monat danach"${m >= h.slice(0, 7) ? ' disabled' : ''}>▶</button></div><div class="tk-g">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(t => `<span>${t}</span>`).join('')}${'<i></i>'.repeat(leer)}${Array.from({ length: tage }, (_, i) => {
        const d = m + '-' + zwei(i + 1), zu = d > h || d < start, s = zu ? '' : o.stand(d) || '', b = s === 'fertig' && o.bild ? o.bild(d) || '' : '';
        return `<button type="button" data-d="${d}"${zu ? ' disabled' : ''} class="${d === h ? 'heute ' : ''}${d === o.tag ? 'hier ' : ''}${s === 'fertig' ? 'fertig ' : s === 'offen' ? 'angefangen ' : ''}${b ? 'mitbild' : ''}" aria-label="${lang(d)}${d === h ? ', heute' : ''}${s === 'fertig' ? ', gelöst' : s === 'offen' ? ', angefangen' : ''}">${b}${b ? `<b>${i + 1}</b>` : i + 1}</button>`;
      }).join('')}</div></div>`;
      wirt.querySelectorAll('[data-n]').forEach(k => { k.onclick = () => { m = schiebe(+k.dataset.n); zeichne(k.dataset.n) } });
      wirt.querySelectorAll('[data-d]').forEach(k => { k.onclick = () => o.waehle(k.dataset.d) });
      if (fokus) { const k = wirt.querySelector(`[data-n="${fokus}"]:enabled`) || wirt.querySelector('[data-n]:enabled'); if (k) k.focus() }
    })();
  }
  return { heute, plus, abstand, wtag, wochentag, kurz, lang, zufall, ausAdresse, link, beiWechsel, teile, kalender, echt };
})();
// ================= MOTOR 1 · erzeugt aus dem Datum genau ein Rätsel „Schicht für Schicht“ =================
// Bleche mit Löchern liegen übereinander. Gesucht: Reihenfolge (und Drehung), bei der von oben die Vorlage zu sehen ist.
// NIE ÄNDERN, sobald es online ist: Jede Änderung hier gibt allen Tagen ein anderes Rätsel. Neue Regeln nur ab einem festen künftigen Datum dazusetzen (siehe pruefung/vorrat.js, Prüfsumme).
window.SCHICHT = (() => {
  'use strict';
  const S = 5, F = S * S, START = '2026-12-01';
  // Nach Wochentag (0 = Sonntag). n Bleche, w davon Ausschuss, d drehbar, c Farben (weniger als Bleche: gleiche Farben auf mehreren), z so viele zweifarbig, irr [min, max] Sackgassen beim Suchen von oben
  const PLAN = [
    { n: 6, w: 1, d: 1, c: 4, z: 0, irr: [3, 40] },
    { n: 4, w: 0, d: 0, c: 4, z: 0, irr: [0, 2] },
    { n: 5, w: 0, d: 0, c: 4, z: 0, irr: [0, 4] },
    { n: 4, w: 0, d: 1, c: 4, z: 0, irr: [0, 3] },
    { n: 5, w: 0, d: 1, c: 5, z: 0, irr: [0, 4] },
    { n: 6, w: 1, d: 0, c: 4, z: 2, irr: [1, 12] },
    { n: 5, w: 0, d: 1, c: 3, z: 2, irr: [2, 25] },
  ];
  const drehe = (b, k) => { for (; k > 0; k--) { const r = new Array(F); for (let i = 0; i < F; i++) r[(i % S) * S + S - 1 - (i / S | 0)] = b[i]; b = r } return b };
  const gleich = (a, b) => { for (let i = 0; i < F; i++) if (a[i] !== b[i]) return false; return true };
  const nachbarn = Array.from({ length: F }, (_, i) => { const l = []; if (i % S) l.push(i - 1); if (i % S < S - 1) l.push(i + 1); if (i >= S) l.push(i - S); if (i < F - S) l.push(i + S); return l });
  // stapel: Liste von Blechen, oben zuerst. Ergebnis: Farbe je Feld (0 = Tisch) und wer dort zu sehen ist
  function presse(stapel) {
    const bild = new Array(F).fill(0), wer = new Array(F).fill(-1);
    stapel.forEach((b, k) => { for (let i = 0; i < F; i++) if (b[i] && !bild[i]) { bild[i] = b[i]; wer[i] = k } });
    return { bild, wer };
  }
  // Zählt alle Lösungen (höchstens bis 2) von oben nach unten. irr = Sackgassen: Blech passte zuerst, führte aber nicht zum Ziel
  function loese(bleche, vorlage, k, drehbar) {
    const form = bleche.map(b => drehbar ? [0, 1, 2, 3].map(r => drehe(b, r)) : [b]), weg = []; let knoten = 0; const alle = [];
    (function tiefer(offen, frei) {
      if (alle.length > 1) return;
      if (weg.length === k) { for (let i = 0; i < F; i++) if (offen[i] && vorlage[i]) return; alle.push(weg.slice()); return }
      for (const p of frei) for (let r = 0; r < form[p].length; r++) {
        const b = form[p][r]; let ok = true; for (let i = 0; i < F && ok; i++) if (b[i] && offen[i] && b[i] !== vorlage[i]) ok = false; if (!ok) continue;
        knoten++; weg.push([p, r]); tiefer(offen.map((o, i) => o && !b[i]), frei.filter(x => x !== p)); weg.pop();
      }
    })(new Array(F).fill(true), bleche.map((_, i) => i));
    return { alle, irr: knoten - k };
  }
  function blech(r, groesse) {                                            // zusammenhängend, sonst fiele es auseinander
    const b = new Array(F).fill(0), rand = [r(F)]; let n = 0;
    while (n < groesse) { const i = rand.splice(r(rand.length), 1)[0]; if (b[i]) continue; b[i] = 1; n++; for (const j of nachbarn[i]) if (!b[j]) rand.push(j) }
    return b;
  }
  const mische = (l, r) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = r(i + 1); [l[i], l[j]] = [l[j], l[i]] } return l };
  function versuch(r, P) {
    const k = P.n - P.w, palette = mische([1, 2, 3, 4, 5], r).slice(0, P.c), farben = mische(Array.from({ length: P.n }, (_, i) => palette[i % P.c]), r);
    const L = [];
    for (let i = 0; i < P.n; i++) {
      const b = blech(r, (P.n < 5 ? 9 : 7) + r(6)).map(x => x * farben[i]);
      if (i < P.z) { const andere = palette.filter(f => f !== farben[i])[r(P.c - 1)], quer = r(2), ab = 2 + r(2); for (let j = 0; j < F; j++) if (b[j] && (quer ? j % S : j / S | 0) >= ab) b[j] = andere; if (new Set(b.filter(Boolean)).size < 2) return null }
      if (P.d && [1, 2, 3].some(q => gleich(b, drehe(b, q)))) return null;
      L.push(b);
    }
    for (let i = 0; i < P.n; i++) for (let j = 0; j < i; j++) for (let q = 0; q < (P.d ? 4 : 1); q++) if (gleich(L[i], drehe(L[j], q))) return null;
    const folge = mische(L.map((_, i) => i), r), { bild, wer } = presse(folge.slice(0, k).map(i => L[i]));
    for (let i = 0; i < k; i++) if (wer.filter(w => w === i).length < 3) return null;   // jedes Blech muss zu sehen sein
    if (bild.filter(Boolean).length < 20) return null;
    const l = loese(L, bild, k, P.d); if (l.alle.length !== 1 || l.irr < P.irr[0] || l.irr > P.irr[1]) return null;
    // So liegen sie am Anfang: gemischt und verdreht, kein Blech schon ganz richtig
    const lage = mische(L.map((_, i) => i), r), dreh = L.map(() => P.d ? r(4) : 0);
    if (lage.some((p, i) => i < k && folge[i] === p && dreh[p] === 0)) return null;
    return { bleche: L, vorlage: bild, k, drehbar: !!P.d, lage, dreh, loesung: folge.slice(0, k), irr: l.irr };
  }
  function raetsel(d) {
    const P = PLAN[TAG.wtag(d)], r = TAG.zufall('Schicht für Schicht ' + d);
    for (let n = 1; ; n++) { const R = versuch(r, P); if (R) { R.d = d; R.nr = TAG.abstand(START, d) + 1; R.versuche = n; return R } if (n > 200000) throw new Error('kein Rätsel für ' + d) }
  }
  return { S, F, START, PLAN, drehe, presse, loese, raetsel };
})();
// ================= ZEICHNEN · Bleche und Vorlage als SVG, auch für die Startseite des Studios =================
window.SCHICHTBILD = (() => {
  'use strict';
  // Jede Farbe hat zusätzlich eine eigene Prägung, damit niemand Farben unterscheiden können muss. Alle Zeichen sehen nach einer Vierteldrehung gleich aus.
  const FARBE = [null, ['#f2b632', '#b27c0c'], ['#df5a48', '#97291c'], ['#2fa79c', '#14665f'], ['#9a78dd', '#5d3fa0'], ['#e9e5d8', '#9b9582']], S = 5, Z = 20;
  const ZEICHEN = [null, (x, y, f) => `<circle cx="${x}" cy="${y}" r="3" fill="${f}"/>`, (x, y, f) => `<path d="M${x - 4} ${y}h8M${x} ${y - 4}v8" stroke="${f}" stroke-width="2.2"/>`, (x, y, f) => `<rect x="${x - 3}" y="${y - 3}" width="6" height="6" fill="none" stroke="${f}" stroke-width="1.9"/>`, (x, y, f) => `<path d="M${x - 3} ${y - 3}l6 6M${x + 3} ${y - 3}l-6 6" stroke="${f}" stroke-width="2.2"/>`, (x, y, f) => `<circle cx="${x}" cy="${y}" r="3.1" fill="none" stroke="${f}" stroke-width="1.7"/>`];
  // Form aus abgerundeten Feldern, zu den Nachbarn hin verbunden
  function form(b, faerbe) {
    let t = '';
    for (let i = 0; i < 25; i++) {
      if (!b[i]) continue; const x = i % S, y = i / S | 0, f = faerbe(b[i]), X = x * Z, Y = y * Z, re = x < 4 && b[i + 1], un = y < 4 && b[i + S];
      t += `<rect x="${X + 1}" y="${Y + 1}" width="18" height="18" rx="4.5" fill="${f}"/>`;
      if (re) t += `<rect x="${X + 10}" y="${Y + 1}" width="10.2" height="18" fill="${f}"/><rect x="${X + 20}" y="${Y + 1}" width="10" height="18" fill="${faerbe(re)}"/>`;
      if (un) t += `<rect x="${X + 1}" y="${Y + 10}" width="18" height="10.2" fill="${f}"/><rect x="${X + 1}" y="${Y + 20}" width="18" height="10" fill="${faerbe(un)}"/>`;
      if (re && un && b[i + S + 1]) t += [[18, 18, b[i]], [20, 18, re], [18, 20, un], [20, 20, b[i + S + 1]]].map(([a, c, w]) => `<rect x="${X + a}" y="${Y + c}" width="2.1" height="2.1" fill="${faerbe(w)}"/>`).join('');
    }
    return t;
  }
  const praegung = b => b.map((f, i) => f ? ZEICHEN[f](i % S * Z + 10, (i / S | 0) * Z + 10, FARBE[f][1]) : '').join('');
  const huelle = (t, k = '') => `<svg viewBox="-3 -3 106 106"${k} aria-hidden="true">${t}</svg>`;
  const lage = (b, k = '') => `<g filter="url(#fSch)"${k}><g transform="translate(0 1.8)">${form(b, f => FARBE[f][1])}</g>${form(b, f => FARBE[f][0])}${praegung(b)}</g>`;
  const gitter = (() => { let t = ''; for (let i = 0; i < 25; i++) t += `<circle cx="${i % S * Z + 10}" cy="${(i / S | 0) * Z + 10}" r="1.1" fill="#ffffff40"/>`; return t })();
  return {
    blech: b => huelle(gitter + lage(b)),
    // Die Vorlage ist flach gezeichnet: Schatten würden verraten, was oben liegt
    flach: (b, extra = '') => huelle(gitter + form(b, f => FARBE[f][0]) + praegung(b) + extra),
    stapel: (l, extra = '', auf = false) => huelle(gitter + l.slice().reverse().map((b, i) => lage(b, auf ? ` class="fall" style="--i:${i}"` : '')).join('') + extra),
    felder: (l, art) => `<g class="${art}">` + l.map(i => { const x = i % S * Z, y = (i / S | 0) * Z, k = `M${x + 4} ${y + 16}L${x + 16} ${y + 4}`; return art === 'fehl' ? `<path class="u" d="${k}"/><path d="${k}"/>` : `<rect x="${x + 1.5}" y="${y + 1.5}" width="17" height="17" rx="4"/>` }).join('') + '</g>',
  };
})();
// ================= STREIFEN auf der Startseite: zeigt die Vorlage von heute =================
(() => {
  const e = document.getElementById('tagesraetsel'); if (!e) return;
  function male() {
    try {
      const d = TAG.heute(), R = SCHICHT.raetsel(d); let z = null; try { z = JSON.parse(localStorage.getItem('sek1-tagesraetsel')).tage[d] } catch (x) { }
      const satz = z && z.f ? `Schon gepresst, ${z.n === 1 && !z.v ? 'auf Anhieb' : 'mit ' + z.n + (z.n > 1 ? ' Pressungen' : ' Pressung')}. Ältere Tage kannst du im Kalender nachholen.` : `${['', '', '', '', 'Vier', 'Fünf', 'Sechs'][R.bleche.length]} Bleche mit Löchern. Stapel sie so, dass genau dieses Bild herauskommt.`;
      e.innerHTML = `<a class="tr" href="spiel.html?s=tagesraetsel"><span class="tr-b">${SCHICHTBILD.flach(R.vorlage)}</span><span class="tr-t"><small>${TAG.lang(d)}</small><strong>Rätsel des Tages</strong><span>${satz}</span></span><b class="tr-k">${z && z.f ? 'Ansehen' : z ? 'Weiter' : 'Los'}</b></a>`;
    } catch (x) { console.warn('Rätsel des Tages', x) }
  }
  male(); TAG.beiWechsel(male); addEventListener('pageshow', x => { if (x.persisted) male() });
})();
