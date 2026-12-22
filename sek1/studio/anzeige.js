// ================= Leistungsanzeige fürs Beta-Test-Studio =================
// Einschalten: ?fps an die Adresse hängen (sek1/?fps oder spiel.html?s=chester&fps), ausschalten mit ?fps=0. Gilt, bis der Browser-Tab geschlossen wird.
// Einbau: <script src="studio/anzeige.js"></script> am Ende von index.html (merkt sich nur den Schalter) und spiel.html.
// Misst von außen, die Spiele müssen dafür nichts tun. Es wird nichts verschickt, alles bleibt auf dem Gerät.
(() => {
  const SCHALTER = 'sek1-fps', q = new URLSearchParams(location.search); let an = false;
  try { if (q.has('fps')) q.get('fps') === '0' ? sessionStorage.removeItem(SCHALTER) : sessionStorage.setItem(SCHALTER, '1'); an = !!sessionStorage.getItem(SCHALTER) } catch (e) { an = q.has('fps') && q.get('fps') !== '0' }
  const kopf = document.querySelector('header'), buehne = document.getElementById('buehne'); if (!an || !kopf || !buehne) return;

  // ---------- Mitzählen im Spielfenster (auch in Spielen, die das Spiel selbst wieder einbettet) ----------
  const FENSTER = [];
  function haken(w) {
    try { if (!w.document || !w.requestAnimationFrame) return; if (!w.__anz) {
      const m = w.__anz = { w, bilder: 0, js: 0, rufe: 0, drei: 0, t: -1, lang: 0, gpu: '' }; FENSTER.push(m);
      const raf = w.requestAnimationFrame;
      w.requestAnimationFrame = function (f) { return raf.call(w, t => { if (t !== m.t) { if (m.t >= 0 && t - m.t < 2000) m.lang = Math.max(m.lang, t - m.t); m.t = t; m.bilder++ } const a = performance.now(); try { f(t) } finally { m.js += performance.now() - a } }) };
      for (const C of [w.WebGLRenderingContext, w.WebGL2RenderingContext]) if (C) { const p = C.prototype, z = (n, k) => { const alt = p[n]; if (alt) p[n] = function (art, a, b, c, d) { m.rufe++; m.gl = this; const [zahl, mal] = k(a, b, c, d); if (art === 4) m.drei += zahl / 3 * mal; return alt.apply(this, arguments) } };
        z('drawElements', a => [a, 1]); z('drawArrays', (a, b) => [b, 1]); z('drawElementsInstanced', (a, b, c, d) => [a, d]); z('drawArraysInstanced', (a, b, c) => [b, c]) }
    } for (const f of w.document.querySelectorAll('iframe')) haken(f.contentWindow) } catch (e) { }
  }

  // ---------- Bedienfläche: Zahl in der Leiste, damit nichts vom Spiel verdeckt wird ----------
  const stil = document.createElement('style'); stil.textContent = `#anz{min-width:88px;justify-content:center;font-variant-numeric:tabular-nums;font-weight:650}
#anzT{position:absolute;right:8px;top:8px;z-index:5;width:min(330px,calc(100% - 16px));max-height:calc(100% - 16px);overflow:auto;background:#12202bf2;border:1px solid #35495a;border-radius:12px;padding:12px 14px;font-size:14px;line-height:1.45}
#anzT b{font-size:17px}#anzT p{margin:0 0 8px}#anzT table{border-collapse:collapse;width:100%;margin:0 0 10px}#anzT td{padding:2px 0;vertical-align:top}#anzT td:last-child{text-align:right;font-variant-numeric:tabular-nums}
#anzT div{display:flex;flex-wrap:wrap;gap:8px}#anzT button{min-height:44px;flex:1 1 130px;border:1px solid #35495a;border-radius:9px;background:#1b2e3c;color:var(--text);font:inherit;font-weight:650;cursor:pointer}#anzT button.haupt{background:var(--accent);border-color:var(--accent);color:#1d1503}
#anzT button:focus-visible{outline:2px solid var(--text);outline-offset:2px}`; document.head.append(stil);
  const knopf = document.createElement('button'); knopf.type = 'button'; knopf.id = 'anz'; knopf.textContent = '… B/s'; knopf.title = 'Bilder pro Sekunde, antippen für mehr'; knopf.setAttribute('aria-expanded', 'false');
  kopf.insertBefore(knopf, document.getElementById('neu'));
  const tafel = document.createElement('section'); tafel.id = 'anzT'; tafel.hidden = true; tafel.setAttribute('aria-label', 'Leistung');
  tafel.innerHTML = '<p id="anzU" role="status"></p><table><tbody id="anzZ"></tbody></table><div><button type="button" class="haupt" id="anzM">30 Sekunden messen</button><button type="button" id="anzA">Automatik ausschalten</button><button type="button" id="anzK">Werte kopieren</button></div>'; buehne.append(tafel);
  const $ = i => document.getElementById(i), zahl = n => Math.round(n).toLocaleString('de-DE');
  knopf.onclick = () => { tafel.hidden = !tafel.hidden; knopf.setAttribute('aria-expanded', String(!tafel.hidden)); zeige() };
  const urteil = (f, s) => f >= 50 && s >= 35 ? 'läuft flüssig' : f >= 28 && s >= 18 ? 'geht, aber nicht ganz flüssig' : 'ruckelt';

  // ---------- Jede Sekunde auswerten ----------
  let W = null, messung = null, ergebnis = '', vorher = performance.now(), leer = 0;
  function takt() {
    const jetzt = performance.now(), s = (jetzt - vorher) / 1000; vorher = jetzt; const f = document.querySelector('#buehne iframe'); if (f) haken(f.contentWindow);
    let best = null; for (let i = FENSTER.length; i--;) { const m = FENSTER[i]; let lebt = false; try { lebt = m.w.__anz === m } catch (e) { } if (!lebt) { FENSTER.splice(i, 1); continue } if (!best || m.rufe > best.rufe || (m.rufe === best.rufe && m.bilder > best.bilder)) best = m }
    if (best && best.bilder && s < 3 && !document.hidden) {
      const c = [...best.w.document.querySelectorAll('canvas')].filter(c => c.getBoundingClientRect().width > innerWidth * 0.4).sort((a, b) => b.width - a.width)[0]; let L = null; try { L = best.w.LEISTUNG && best.w.LEISTUNG.stand() } catch (e) { }
      if (!best.gpu && best.gl) try { const x = best.gl.getExtension('WEBGL_debug_renderer_info'); best.gpu = String(best.gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : best.gl.RENDERER)).slice(0, 60) } catch (e) { best.gpu = '?' }
      W = { fps: best.bilder / s, js: best.js / best.bilder, rufe: best.rufe / best.bilder, drei: best.drei / best.bilder, lang: best.lang, bild: c ? c.width + ' × ' + c.height : '–', L, gpu: best.gpu, w: best.w };
      knopf.textContent = Math.round(W.fps) + ' B/s'; leer = 0;
      if (messung) { messung.v.push(W.fps); messung.js.push(W.js); if (messung.v.length >= 30) fertig() }
    } else if (++leer > 2) { knopf.textContent = 'Pause'; W = null }
    for (const m of FENSTER) m.bilder = m.js = m.rufe = m.drei = m.lang = 0; if (!tafel.hidden) zeige(); else if (messung) knopf.textContent = Math.round(W ? W.fps : 0) + ' · ' + (30 - messung.v.length) + ' s';
  }
  function fertig() { const v = messung.v.slice(1), a = v.reduce((x, y) => x + y, 0) / v.length, u = v.slice().sort((x, y) => x - y)[1]; messung = null;
    ergebnis = `${Math.round(a)} Bilder pro Sekunde im Schnitt, ${Math.round(u)} in einer schwachen Sekunde: ${urteil(a, u)}`; tafel.hidden = false; knopf.setAttribute('aria-expanded', 'true') }
  function zeilen() { const L = W && W.L; return W ? [['Bilder pro Sekunde', Math.round(W.fps)], ['Längste Lücke', Math.round(W.lang) + ' ms'], ['Rechenzeit je Bild', W.js.toFixed(1).replace('.', ',') + ' ms'], ['Zeichenaufrufe je Bild', zahl(W.rufe)], ['Dreiecke je Bild', zahl(W.drei)], ['Bildgröße', W.bild],
    ['Automatik', L ? (L.modus === 'auto' ? (Object.values(L.regler).every(x => !x) ? 'an, volle Qualität' : 'an, spart gerade') : 'aus') : 'in diesem Spiel noch nicht'], ...(L ? [['Auflösung, Schatten, Sicht', Object.entries(L.regler).slice(0, 3).map(([k, v]) => v + ' von ' + L.max[k]).join(' · ')]] : []), ['Grafik', W.gpu || '–']] : [] }
  function zeige() {
    $('anzU').innerHTML = ''; const b = document.createElement('b'); b.textContent = messung ? `Messung läuft, noch ${30 - messung.v.length} Sekunden. Spiel ganz normal weiter.` : ergebnis || (W ? 'Gerade: ' + urteil(W.fps, 1000 / Math.max(1, W.lang)) : 'Das Spiel zeichnet gerade nicht.'); $('anzU').append(b);
    $('anzZ').replaceChildren(...zeilen().map(z => { const r = document.createElement('tr'); for (const t of z) { const d = document.createElement('td'); d.textContent = t; r.append(d) } return r }));
    const L = W && W.L; $('anzA').hidden = !L; if (L) $('anzA').textContent = L.modus === 'auto' ? 'Automatik ausschalten' : 'Automatik einschalten';
  }
  $('anzM').onclick = () => { messung = { v: [], js: [] }; ergebnis = ''; tafel.hidden = true; knopf.setAttribute('aria-expanded', 'false'); const f = document.querySelector('#buehne iframe'); if (f) f.contentWindow.focus() };
  $('anzA').onclick = () => { const l = W && W.w.LEISTUNG; if (!l) return; l.stand().modus === 'auto' ? l.fest('hoch') : l.auto(); W.L = l.stand(); ergebnis = ''; zeige() };
  $('anzK').onclick = async () => { const t = [document.title, ergebnis, ...zeilen().map(z => z.join(': ')), 'Bildschirm: ' + screen.width + ' × ' + screen.height + ', Faktor ' + devicePixelRatio, navigator.userAgent].filter(Boolean).join('\n'); let ok = false; try { await navigator.clipboard.writeText(t); ok = true } catch (e) { } $('anzK').textContent = ok ? 'Kopiert' : 'Kopieren geht hier nicht'; setTimeout(() => { $('anzK').textContent = 'Werte kopieren' }, 2500) };
  setInterval(takt, 1000);
})();
