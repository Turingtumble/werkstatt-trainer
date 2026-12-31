// ================= Als App auf den Startbildschirm: Vollbild ohne Adressleiste, auch auf dem iPhone =================
// Das iPhone kennt kein Vollbild für Webseiten. Als App vom Home-Bildschirm fehlt die Adressleiste dort trotzdem (app.webmanifest, Symbole in studio/app/).
// APP.drin: läuft gerade als App. APP.zeige(): Anleitung passend zum Gerät. Die Anleitung öffnet sich nie von selbst.
// Auf iPhone und iPad hat die App einen eigenen, anfangs leeren Speicher. Darum steht der Weg über die Spielstand-Datei gleich dabei.
window.APP = (() => {
  const art = a => matchMedia('(display-mode: ' + a + ')').matches, finger = matchMedia('(pointer:coarse)').matches;
  const drin = navigator.standalone === true || art('standalone') || (finger && !document.fullscreenElement && art('fullscreen'));
  const apfel = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let angebot = null, melder = () => { };
  addEventListener('beforeinstallprompt', e => { if (finger) { angebot = e; melder() } });
  addEventListener('appinstalled', () => { angebot = null });

  function zeige() {
    let d = document.getElementById('appTafel'); if (d) d.remove();
    const s = document.createElement('style'); s.textContent = `#appTafel{box-sizing:border-box;width:min(94vw,470px);max-width:none;max-height:94vh;max-height:94dvh;padding:0;border:1px solid #35495a;border-radius:14px;background:#182731;color:#eef3f6;font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow:hidden}
#appTafel[open]{display:flex;flex-direction:column}#appTafel::backdrop{background:#000a}
#appTafel .t{overflow:auto;padding:18px 20px 4px}#appTafel h2{display:flex;align-items:center;gap:12px;margin:0 0 10px;font-size:1.25rem;line-height:1.25}#appTafel h2 img{width:48px;height:48px;border-radius:11px}
#appTafel p{margin:0 0 10px;color:#c5d2db}#appTafel ol{margin:0 0 12px;padding-left:22px}#appTafel li{margin:5px 0}#appTafel b{color:#ffb84d;font-weight:650}
#appTafel .k{flex:0 0 auto;display:flex;flex-wrap:wrap;gap:8px;padding:10px 20px 16px}#appTafel button{min-height:44px;padding:0 16px;border:1px solid #35495a;border-radius:9px;background:#1b2e3c;color:#eef3f6;font:inherit;font-weight:650;cursor:pointer}#appTafel button.haupt{background:#ffb84d;border-color:#ffb84d;color:#1d1503}
#appTafel button:focus-visible{outline:3px solid #fff;outline-offset:2px}
@media (max-width:350px){#appTafel{font-size:14.5px;line-height:1.35}#appTafel .t{padding:12px 14px 0}#appTafel h2{margin-bottom:6px}#appTafel h2 img{width:34px;height:34px}#appTafel p,#appTafel ol{margin-bottom:7px}#appTafel li{margin:3px 0}#appTafel .k{padding:8px 14px 12px}#appTafel button{padding:0 11px}}
@media (max-height:430px){#appTafel{width:min(94vw,640px);font-size:15px;line-height:1.35}#appTafel .t{padding-top:12px}#appTafel h2{margin-bottom:6px}#appTafel h2 img{width:34px;height:34px}#appTafel p{margin-bottom:6px}#appTafel ol{margin-bottom:6px}#appTafel li{margin:2px 0}#appTafel .k{padding:8px 20px 10px}}`;
    const schritte = apfel
      ? ['Tippe in <b>Safari</b> auf <b>Teilen</b> (Quadrat mit Pfeil nach oben, manchmal hinter den drei Punkten).', 'Wähle <b>Zum Home-Bildschirm</b>. „Als Web-App öffnen“ bleibt an.', 'Tippe auf <b>Hinzufügen</b> und starte über das neue Symbol.']
      : angebot ? null : ['Öffne im Browser das Menü mit den <b>drei Punkten</b>.', 'Wähle <b>Zum Startbildschirm hinzufügen</b> oder <b>App installieren</b>.', 'Starte das Spiel über das neue Symbol.'];
    d = document.createElement('dialog'); d.id = 'appTafel'; d.setAttribute('aria-labelledby', 'appTitel');
    d.innerHTML = '<div class="t"><h2><img src="studio/app/symbol-192.png" alt=""><span id="appTitel">Vollbild als App</span></h2><p>So läuft das Spiel ohne Adressleiste, ganz ohne App-Store.</p>'
      + (schritte ? '<ol><li>' + schritte.join('</li><li>') + '</li></ol>' : '')
      + (apfel ? '<p>Die App fängt bei null an. Schon gespielt? Dann speichere vorher deinen Spielstand als Datei und lade ihn in der App.</p>' : '') + '</div><div class="k"></div>';
    d.append(s); const k = d.querySelector('.k');
    const knopf = (text, tun, haupt) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; if (haupt) b.className = 'haupt'; b.onclick = tun; k.append(b) };
    if (!schritte) knopf('App installieren', () => { const a = angebot; angebot = null; d.close(); a.prompt() }, 1);
    knopf(schritte ? 'Verstanden' : 'Nicht jetzt', () => d.close(), !!schritte);
    let weiter = null, sichern = false;
    if (apfel && window.SEK1_SPEICHER) knopf('Spielstand speichern', () => { sichern = true; d.close() });
    d.onclose = () => { d.remove(); if (weiter) weiter(); if (sichern) SEK1_SPEICHER.oeffne() };
    document.body.append(d); if (window.SEK1_SPEICHER && SEK1_SPEICHER.halt) weiter = SEK1_SPEICHER.halt(); d.showModal();
  }
  return { drin, finger, apfel, zeige, set beiAngebot(f) { melder = f } };
})();
