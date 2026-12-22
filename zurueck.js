/* zurueck.js – Knopf „← Alle Übungen“ in jeder Übung, führt zur Startseite (index.html).
   Einbau: <script src="zurueck.js?v=1"></script> als letzte Zeile vor </body>, sonst ist an der Übung nichts zu ändern.
   Fehlt die Datei (Übung einzeln weitergegeben), läuft die Übung ohne den Knopf weiter.
   Wer schon etwas getan hat, wird vorher gefragt. data-ohne-frage am script-Tag schaltet die Frage ab (Seite speichert alles selbst). */
(function () {
  'use strict';
  if (window.top !== window) return; /* eingebettet: kein eigener Ausstieg (nicht window.self: farbenrad.html hat eine Funktion self) */
  var ZIEL = './', ohneFrage = !!(document.currentScript && document.currentScript.hasAttribute('data-ohne-frage'));

  var st = document.createElement('style');
  st.textContent = '.zurKnopf{display:inline-block;box-sizing:border-box;padding:7px 12px;border:1px solid #b9c5d1;border-radius:9px;background:#fff;color:#1F4E79;font:700 15px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-decoration:none;white-space:nowrap;cursor:pointer}' +
    '.zurKnopf:hover{border-color:#1F4E79}.zurKnopf:focus-visible{outline:3px solid #B45309;outline-offset:2px}' +
    '.zurZeile{padding:10px 0 4px;text-align:left}' +
    '.zurKarte{float:right;margin:0 0 6px 10px}' +
    '.zurFest{position:fixed;right:12px;top:calc(56px + env(safe-area-inset-top));z-index:5;border:0;border-radius:20px;background:rgba(255,255,255,.9);color:#1d2430}' +
    '.zurFrage{border:0;border-radius:14px;padding:20px;width:min(92vw,360px);background:#fff;color:#1d2430;font:17px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:left;box-shadow:0 8px 30px rgba(0,0,0,.35)}' +
    '.zurFrage::backdrop{background:rgba(0,0,0,.5)}.zurFrage p{margin:0 0 14px}.zurFrage p:first-child{font-weight:700;font-size:19px;margin-bottom:6px}' +
    '.zurFrage div{display:flex;flex-wrap:wrap;gap:10px}.zurFrage button{font:700 16px/1.3 inherit;font-family:inherit;padding:11px 16px;border-radius:9px;border:2px solid #1F4E79;background:#fff;color:#1F4E79;cursor:pointer;margin:0}' +
    '.zurFrage button.ja{background:#1F4E79;color:#fff}' +
    '@media print{.zurZeile,.zurFest{display:none!important}}';
  document.head.appendChild(st);

  /* Hat jemand schon etwas getan? Dann vor dem Verlassen fragen. */
  var getan = false;
  function merke(e) { var z = e.target; if (z && z.closest && z.closest('.zurKnopf,.zurFrage')) return; getan = true; }
  ['pointerdown', 'keydown', 'input'].forEach(function (n) { document.addEventListener(n, merke, true); });
  /* Stufen-Übersicht offen: Es läuft keine Runde, die Sterne sind gespeichert. */
  function laeuft() { return getan && !ohneFrage && !document.querySelector('#app .levels'); }

  var frage = null;
  function fragen() {
    if (!window.HTMLDialogElement) { if (window.confirm('Übung verlassen? Was du gerade angefangen hast, kann dabei verloren gehen.')) location.href = ZIEL; return; }
    if (!frage) {
      frage = document.createElement('dialog'); frage.className = 'zurFrage'; frage.setAttribute('aria-label', 'Übung verlassen?');
      frage.innerHTML = '<p>Übung verlassen?</p><p>Was du gerade angefangen hast, kann dabei verloren gehen.</p><div><button type="button" class="ja">Weiter üben</button><button type="button">Verlassen</button></div>';
      var b = frage.querySelectorAll('button');
      b[0].onclick = function () { frage.close(); }; b[1].onclick = function () { location.href = ZIEL; };
      /* Tasten nicht an die Übung weiterreichen. keyup muss durch, sonst läuft die Figur im 3D-Flur weiter. */
      frage.addEventListener('keydown', function (e) { e.stopPropagation(); });
      document.body.appendChild(frage);
    }
    frage.showModal();
  }
  function knopf(klasse) {
    var a = document.createElement('a'); a.href = ZIEL; a.className = 'zurKnopf ' + (klasse || ''); a.textContent = '← Alle Übungen';
    a.addEventListener('click', function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; if (laeuft()) { e.preventDefault(); fragen(); } });
    return a;
  }

  var tb = document.getElementById('tb'), card = document.getElementById('card');
  if (tb && card) { /* 3D-Flur: unter „Hilfe“ und „Menü“, dazu in jeder Tafel mit Überschrift */
    document.body.appendChild(knopf('zurFest'));
    var inKarte = function () { if (card.querySelector('h1') && !card.querySelector('.zurKnopf')) card.insertBefore(knopf('zurKarte'), card.firstChild); };
    new MutationObserver(inKarte).observe(card, { childList: true }); inKarte();
  } else {
    var ort = document.querySelector('.wrap') || document.querySelector('main') || document.body, z = document.createElement('div');
    z.className = 'zurZeile'; z.appendChild(knopf()); ort.insertBefore(z, ort.firstChild);
  }
})();
