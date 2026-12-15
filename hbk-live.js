/* hbk-live.js – Kopplung der Spiele an den Schulserver (Lehrkraft rufen, Klassen-Übersicht, Fokus-Anzeige).
   Ohne Raum passiert NICHTS: kein Netzwerkzugriff, das Spiel läuft offline wie bisher.
   Raum kommt aus ?raum=A214 (optional &platz=7) oder aus dem Feld „Im Unterricht? Raum eintragen“.
   Es werden keine Namen übertragen, nur Raum, Platz, Spiel, Stufe, Treffer, Punkte (und Fokus, falls am Server eingeschaltet). */
(function () {
  'use strict';
  var API = 'https://hbk-digital.de/I40/stochastik/api.php';
  var q = new URLSearchParams(location.search);
  /* Nur für lokale Tests: ?api=http://localhost:8080/api.php */
  var qa = q.get('api'); if (qa && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(qa)) API = qa;
  var SPIEL = (location.pathname.split('/').pop() || 'index').replace(/\.html?$/, '') || 'index';
  var KEY = 'hbk_live', GUELTIG = 12 * 3600 * 1000;
  var RX_RAUM = /^[A-Z0-9][A-Z0-9-]{0,9}$/, RX_PLATZ = /^[A-Z0-9]{1,3}$/;

  function laden() { try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && Date.now() - v.t < GUELTIG) return v; } catch (e) {} return null; }
  function sichern(v) { try { if (v) { v.t = Date.now(); localStorage.setItem(KEY, JSON.stringify(v)); } else localStorage.removeItem(KEY); } catch (e) {} }

  var cfg = laden();
  var qr = (q.get('raum') || '').toUpperCase().trim(), qp = (q.get('platz') || '').toUpperCase().trim();
  if (RX_RAUM.test(qr)) { cfg = { raum: qr, platz: RX_PLATZ.test(qp) ? qp : (cfg && cfg.raum === qr ? cfg.platz : ''), t: 0 }; sichern(cfg); }

  /* ---------- Oberfläche ---------- */
  var css = '#hbkBar{position:fixed;left:12px;bottom:12px;z-index:49;display:flex;flex-direction:column-reverse;gap:4px;align-items:flex-start;font-family:system-ui,sans-serif}' +
    '#hbkRuf{border:0;border-radius:24px;padding:10px 16px;background:#C62828;color:#fff;font-weight:700;font-size:16px;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer}' +
    '#hbkRuf.an{background:#8a6000}#hbkInfo{font-size:12px;background:rgba(255,255,255,.92);border-radius:10px;padding:3px 8px;color:#333;max-width:200px;line-height:1.25;box-shadow:0 1px 4px rgba(0,0,0,.15)}' +
    '#hbkSetup{margin:28px auto 70px;max-width:760px;text-align:center;font:14px system-ui,sans-serif;color:#555}#hbkSetup a{color:#1F4E79;cursor:pointer;text-decoration:underline}' +
    '#hbkDlg{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:60;display:none;align-items:center;justify-content:center;font-family:system-ui,sans-serif}' +
    '#hbkDlg.open{display:flex}#hbkDlg .b{background:#fff;border-radius:14px;padding:18px;max-width:340px;width:92%;box-shadow:0 6px 24px rgba(0,0,0,.3)}' +
    '#hbkDlg h3{margin:0 0 8px;color:#1F4E79}#hbkDlg label{display:block;font-weight:700;margin:10px 0 4px}' +
    '#hbkDlg input{font-size:18px;padding:8px;border:1px solid #9aa9b8;border-radius:8px;width:100%;box-sizing:border-box;text-transform:uppercase}' +
    '#hbkDlg button{margin-top:12px;margin-right:6px;font-size:16px;padding:9px 14px;border:0;border-radius:8px;background:#1F4E79;color:#fff;font-weight:700}' +
    '#hbkDlg button.sec{background:#e3e9f0;color:#1F4E79}#hbkDlg small{color:#555;display:block;margin-top:8px}#hbkDlg .err{color:#C62828;font-weight:700}' +
    'body.hbk-on{padding-bottom:120px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var dlg = document.createElement('div'); dlg.id = 'hbkDlg'; dlg.setAttribute('role', 'dialog');
  dlg.innerHTML = '<div class="b"><h3>Im Unterricht</h3><p>Tragt den Raum und eure Platznummer ein. Namen braucht es nicht.</p>' +
    '<label for="hbkR">Raum</label><input id="hbkR" maxlength="10" autocomplete="off" placeholder="z. B. A214">' +
    '<label for="hbkP">Platz</label><input id="hbkP" maxlength="3" inputmode="numeric" autocomplete="off" placeholder="z. B. 7">' +
    '<div id="hbkE" class="err"></div><button id="hbkOk">Verbinden</button><button class="sec" id="hbkAb">Abbrechen</button>' +
    '<button class="sec" id="hbkAus" style="display:none">Verbindung trennen</button>' +
    '<small id="hbkHin">Das Spiel meldet dann Spiel, Stufe und Treffer an die Lehrkraft. Ohne Raum läuft alles nur auf diesem Gerät.</small></div>';
  document.body.appendChild(dlg);
  var $ = function (id) { return document.getElementById(id); };

  var setup = document.createElement('div'); setup.id = 'hbkSetup'; document.body.appendChild(setup);
  var bar = null;

  function dialog() {
    $('hbkR').value = cfg ? cfg.raum : ''; $('hbkP').value = cfg ? cfg.platz : ''; $('hbkE').textContent = '';
    $('hbkAus').style.display = cfg ? '' : 'none'; dlg.classList.add('open'); (cfg && cfg.raum ? $('hbkP') : $('hbkR')).focus();
  }
  $('hbkAb').onclick = function () { dlg.classList.remove('open'); };
  $('hbkAus').onclick = function () { dlg.classList.remove('open'); stop(); cfg = null; sichern(null); zeichnen(); };
  $('hbkOk').onclick = function () {
    var r = $('hbkR').value.toUpperCase().trim(), p = $('hbkP').value.toUpperCase().trim();
    if (!RX_RAUM.test(r)) { $('hbkE').textContent = 'Raum prüfen (z. B. A214).'; return; }
    if (!RX_PLATZ.test(p)) { $('hbkE').textContent = 'Platz prüfen (1 bis 3 Zeichen, z. B. 7).'; return; }
    if (!cfg || cfg.raum !== r || cfg.platz !== p) { fokusN = 0; fokusS = 0; } cfg = { raum: r, platz: p, fn: fokusN, fs: Math.round(fokusS) }; sichern(cfg); dlg.classList.remove('open'); zeichnen(); start();
  };

  function zeichnen() {
    if (cfg && cfg.platz) {
      setup.innerHTML = '<a id="hbkAend">Raum ' + cfg.raum + ' · Platz ' + cfg.platz + ' ändern oder trennen</a>';
      if (!bar) { bar = document.createElement('div'); bar.id = 'hbkBar'; bar.innerHTML = '<button id="hbkRuf">✋ Lehrkraft rufen</button><span id="hbkInfo"></span>';
        document.body.appendChild(bar); $('hbkRuf').onclick = rufKlick; }
      document.body.classList.add('hbk-on'); info();
    } else {
      setup.innerHTML = '<a id="hbkAend">Im Unterricht? Raum eintragen</a>';
      if (bar) { bar.remove(); bar = null; } document.body.classList.remove('hbk-on');
    }
    $('hbkAend').onclick = dialog;
  }

  /* ---------- Spielstand mitlesen (ohne Eingriff ins Spiel) ---------- */
  var S = { treffer: 0, versuche: 0 }, fokusAn = false, fokusN = (cfg && cfg.fn) || 0, fokusS = (cfg && cfg.fs) || 0, wegSeit = 0, rufPos = 0, timer = null, ruhe = 0, fehler = 0;
  function g(name) { try { return Function('return typeof ' + name + ' === "undefined" ? undefined : ' + name)(); } catch (e) { return undefined; } }
  function huelle(name, vor) {
    var f = window[name]; if (typeof f !== 'function') return;
    window[name] = function () { var a = arguments; try { vor.apply(this, a); } catch (e) {} return f.apply(this, a); };
  }
  /* Stufen-Spiele: scoreTry(ok) – erster Versuch zählt als Treffer */
  huelle('scoreTry', function (ok) { var L = g('L'); if (L && (L.tries || 0) === 0) { S.versuche++; if (ok) S.treffer++; bald(); } });
  /* Woche 1 kompakt: mark(id, first) */
  huelle('mark', function (id, first) { var res = g('res'); if (res && !(id in res)) { S.versuche++; if (first) S.treffer++; bald(); } });
  /* Prüfgang: decide(sayOk) */
  huelle('decide', function (sayOk) { var G = g('G'); if (G && G.st) { S.versuche++; if (sayOk === (G.st.an === '')) S.treffer++; bald(); } });

  function stufe() {
    var L = g('L'), G = g('G'), app = document.getElementById('app');
    if (SPIEL === 'pruefgang' && G && G.mode && app && app.querySelector('.lamps')) { var GA = g('GANG') || {}; return (GA[G.mode] || 'Gang') + ' · ' + G.n + '/8 in Folge'; }
    if (SPIEL === 'woche1-kompakt') { var k = app && app.querySelector('.kap'); var h = app && app.querySelector('h2');
      if (k) return (h ? h.textContent.replace(/^Aufgabe /, '').split(':')[0] + ' · ' : '') + k.textContent.replace(/Station (\d+) von (\d+) · Schritt (\d+) von (\d+)/, 'St. $1/$2, Schritt $3/$4');
      return app && app.querySelector('.end') ? 'fertig' : 'Übersicht'; }
    if (L && L.tasks && app && !app.querySelector('.levels')) return 'Stufe ' + L.id + ' · ' + (app.querySelector('.end') ? 'Auswertung' : 'Aufgabe ' + Math.min(L.i + 1, L.tasks.length) + '/' + L.tasks.length);
    return SPIEL === 'index' ? 'Startseite' : 'Auswahl';
  }

  /* ---------- Server ---------- */
  function senden(d, beacon) {
    var body = JSON.stringify(Object.assign({ raum: cfg.raum, platz: cfg.platz, spiel: SPIEL }, d));
    if (beacon && navigator.sendBeacon) { try { navigator.sendBeacon(API, new Blob([body], { type: 'text/plain' })); } catch (e) {} return Promise.resolve(null); }
    return fetch(API, { method: 'POST', mode: 'cors', credentials: 'omit', headers: { 'Content-Type': 'text/plain' }, body: body, cache: 'no-store' })
      .then(function (r) { return r.json(); }).then(function (j) { fehler = 0; if (j && j.fehler) throw new Error(j.fehler); return j; })
      .catch(function (e) { fehler++; info(); return null; });
  }
  function status(beacon) {
    if (!cfg || !cfg.platz) return;
    var jetzt = document.visibilityState === 'hidden';
    var d = { a: 'status', stufe: stufe(), treffer: S.treffer, versuche: S.versuche, punkte: +g('points') || 0 };
    if (fokusAn) { d.weg = jetzt; d.fokus_n = fokusN; d.fokus_s = Math.round(fokusS + (wegSeit ? (Date.now() - wegSeit) / 1000 : 0)); }
    var p = senden(d, beacon);
    if (p) p.then(function (j) { if (!j) return; var vorher = fokusAn; fokusAn = !!j.fokus; rufPos = j.ruf || 0; if (fokusAn !== vorher) zeichnen(); info(); });
  }
  var baldT = null; function bald() { clearTimeout(baldT); baldT = setTimeout(status, 1200); }
  function start() { stop(); status(); timer = setInterval(status, 15000); }
  function stop() { clearInterval(timer); timer = null; }

  function rufKlick() {
    $('hbkRuf').disabled = true;
    senden({ a: rufPos ? 'ruf_weg' : 'ruf' }).then(function (j) { $('hbkRuf').disabled = false; if (j) rufPos = j.ruf || 0; info(); });
  }
  function info() {
    if (!bar) return;
    var b = $('hbkRuf'), i = $('hbkInfo');
    b.className = rufPos ? 'an' : ''; b.textContent = rufPos ? '✋ Ruf zurücknehmen' : '✋ Lehrkraft rufen';
    var t = 'Raum ' + cfg.raum + ' · Platz ' + cfg.platz;
    if (rufPos) t += '<br><b>Ihr seid Nr. ' + rufPos + ' auf der Liste.</b>';
    if (fehler > 1) t += '<br>Keine Verbindung zum Server.';
    if (fokusAn) t += '<br>Diese Seite zählt, wie oft sie verlassen wird.';
    i.innerHTML = t;
  }

  /* ---------- Fokus (nur diese Seite, nur wenn am Server eingeschaltet) ---------- */
  document.addEventListener('visibilitychange', function () {
    if (!cfg || !cfg.platz) return;
    if (document.visibilityState === 'hidden') { if (wechsel) return; wegSeit = Date.now(); if (fokusAn) { fokusN++; merken(); } status(true); }
    else { if (wegSeit && fokusAn) { fokusS += (Date.now() - wegSeit) / 1000; merken(); } wegSeit = 0; status(); }
  });
  /* Zähler gelten für die ganze Unterrichtssitzung, auch beim Wechsel zwischen den Spielen */
  function merken() { var c = laden(); if (c && cfg && c.raum === cfg.raum) { c.fn = fokusN; c.fs = Math.round(fokusS); sichern(c); } }
  /* Wechsel zu einem anderen Spiel oder Neuladen zählt nicht als „Seite verlassen“ */
  var wechsel = false;
  window.addEventListener('beforeunload', function () { wechsel = true; });
  window.addEventListener('pagehide', function () { wechsel = true; if (cfg && cfg.platz) status(true); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) wechsel = false; });

  /* Links innerhalb der Spiele behalten den Raum (z. B. Startseite → Spiel) – über localStorage, kein Umschreiben nötig. */
  zeichnen();
  if (cfg && cfg.raum && !cfg.platz) dialog();
  else if (cfg && cfg.platz) start();
})();
