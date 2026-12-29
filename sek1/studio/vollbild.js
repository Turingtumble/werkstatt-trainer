// ================= Vollbild-Angebot fürs Beta-Test-Studio (Vorgabe 27.12.2026, Vorbild Factory Sim) =================
// Beim Öffnen eines Spiels steht sofort eine auffällige Schaltfläche mitten in der Leiste: ein Klick, und das Spiel füllt den Bildschirm.
// In der Leiste, weil sie über dem Spielbild bei neun kleinen Spielen Knöpfe verdeckt hat (Nonogramm, Parabel-Labor, Schach …). Nur der Rundgang hat keine Leiste, dort schwebt sie oben im Bild.
// Sie verschwindet nach dem Klick oder sobald man im Spiel tippt. Der feste Knopf in der Leiste bleibt immer da (spiel.html).
// Eine Reise ist ein Seitenwechsel, dabei beendet der Browser das Vollbild. Erlaubt ist es erst wieder nach einem Klick, darum kommt es beim ersten Klick oder Tastendruck von selbst zurück.
// Einbau: VOLLBILD.angebot(platz) beim Laden (platz: Titel in der Leiste, er macht so lange Platz, oder der body), VOLLBILD.lausche(fenster) für jedes Spielfenster. Wo es kein Vollbild gibt (iPhone, fremde Rahmen), passiert nichts.
window.VOLLBILD = (() => {
  const MERK = 'sek1-vollbild', FSIM = 'fsim-vollbild-zurueck'; // FSIM: so merkt es sich Factory Sim auf derselben Webseite
  const wurzel = document.documentElement, geht = !!document.fullscreenEnabled && !!wurzel.requestFullscreen;
  const an = () => !!document.fullscreenElement, f11 = () => !an() && matchMedia('(display-mode: fullscreen)').matches;
  const lies = k => { try { return sessionStorage.getItem(k) } catch (e) { return null } };
  const setze = (k, wert) => { try { wert ? sessionStorage.setItem(k, '1') : sessionStorage.removeItem(k) } catch (e) { } };
  let zurueck = geht && (lies(MERK) === '1' || lies(FSIM) === '1'), tafel = null, reist = false, nachher = () => { };
  setze(FSIM, false);

  const rein = () => { const p = wurzel.requestFullscreen({ navigationUI: 'hide' }); if (p) p.catch(() => { }) };
  const schalten = () => { if (an()) { const p = document.exitFullscreen(); if (p) p.catch(() => { }) } else rein() };
  const weg = () => { if (tafel) { tafel.remove(); tafel = null } };

  if (geht) {
    document.addEventListener('fullscreenchange', () => { if (an()) { zurueck = false; setze(MERK, true); weg() } else if (!reist) setze(MERK, false) });
    // Beim Verlassen der Seite meldet der Browser „Vollbild aus“. Das war dann kein Wunsch des Spielers.
    const gehen = () => { reist = true; setTimeout(() => { reist = false }, 3000) };
    addEventListener('beforeunload', gehen); addEventListener('pagehide', gehen);
  }

  // Erst „click“, nicht „pointerdown“: Sonst wächst das Bild unter dem Finger, und der Klick trifft den falschen Knopf. Das setTimeout lässt dem Spiel den Vortritt, etwa zum Fangen der Maus.
  const HORCHT = new WeakSet();
  function lausche(w) {
    if (!geht || HORCHT.has(w.document)) return; HORCHT.add(w.document);
    const eigen = e => !!tafel && tafel.contains(e.target); // Die Schaltfläche selbst regelt ihre Klicks und Tasten allein
    w.addEventListener('pointerdown', e => { if (!eigen(e)) weg() }, true);
    w.addEventListener('keydown', e => { if (!eigen(e) && !/^(Tab|Escape|F11|Shift|Control|Alt|Meta)$/.test(e.key)) { weg(); wieder() } }, true);
    if (w !== window) w.addEventListener('click', () => wieder(), true); // In der Leiste zählt der Klick nicht: Dort will man vielleicht gerade weg
  }
  // Gespräche und kleine Spiele laufen in eigenen Rahmen im Spiel, ihre Klicks kommen außen nicht an. Nur nachsehen, solange noch auf den ersten Klick gewartet wird.
  const innen = w => { for (const f of w.document.querySelectorAll('iframe')) try { if (f.contentDocument.readyState !== 'loading') { lausche(f.contentWindow); innen(f.contentWindow) } } catch (e) { } };
  if (geht) setInterval(() => { if (tafel || zurueck) innen(window) }, 500);
  function wieder() { if (!zurueck) return; zurueck = false; if (!an() && !f11()) setTimeout(rein) }

  function angebot(platz, danach) {
    if (danach) nachher = danach;
    if (!geht || an() || f11() || tafel) return;
    const stil = document.createElement('style'); stil.textContent = `#vbAngebot{position:absolute;z-index:4;top:10px;left:50%;transform:translateX(-50%);display:flex;gap:6px;max-width:calc(100% - 20px)}
#vbAngebot button{font:700 18px/1.25 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;border:0;border-radius:12px;cursor:pointer;background:#ffb84d;color:#1d1503;min-height:52px}
#vbAngebot .ja{display:flex;align-items:center;gap:10px;padding:8px 20px;text-align:left;animation:vbAngebot 1.6s ease-in-out infinite}
#vbAngebot .ja i{font:normal 26px/1 system-ui,sans-serif}#vbAngebot small{display:block;font-size:13px;font-weight:500}
#vbAngebot .nein{flex:0 0 44px;background:#12202b;color:#eef3f6;border:1px solid #35495a;font-size:16px}
#vbAngebot button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#vbAngebot.leiste{position:static;transform:none;margin:0 auto;max-width:none}#vbAngebot.leiste+*{display:none}
#vbAngebot.leiste button{min-height:32px;border-radius:8px;font-size:16px;white-space:nowrap}#vbAngebot.leiste .ja{padding:0 18px;gap:8px}#vbAngebot.leiste .ja i{font-size:18px}#vbAngebot.leiste small{display:none}#vbAngebot.leiste .nein{flex-basis:32px;padding:0;justify-content:center;font-size:14px}
@media (max-width:820px){#vbAngebot.leiste{display:none}#vbAngebot.leiste+*{display:block}} /* zu schmal: Dort leuchtet der feste Knopf */
@keyframes vbAngebot{0%,100%{box-shadow:0 0 0 0 #ffb84dbf,0 6px 24px #0008}50%{box-shadow:0 0 0 12px #ffb84d00,0 6px 24px #0008}}
@media (prefers-reduced-motion:reduce){#vbAngebot .ja{animation:none;box-shadow:0 0 0 4px #ffb84d73,0 6px 24px #0008}}
@media (min-width:821px){#vbAngebot:not(.leiste){left:auto;right:60px;transform:none}} /* neben dem festen Knopf, links steht der Titel */
@media (max-width:520px),(max-height:420px){#vbAngebot button{font-size:15px;min-height:44px}#vbAngebot .ja{padding:4px 14px}#vbAngebot small{display:none}}`;
    tafel = document.createElement('div'); tafel.id = 'vbAngebot'; tafel.setAttribute('role', 'group'); tafel.setAttribute('aria-label', 'Vollbild');
    tafel.innerHTML = '<button type="button" class="ja"><i aria-hidden="true">⛶</i><span>In den Vollbildmodus wechseln<small></small></span></button><button type="button" class="nein" aria-label="Nein danke, ohne Vollbild weiter" title="Ohne Vollbild weiter">✕</button>';
    const finger = matchMedia('(pointer:coarse)').matches;
    tafel.querySelector('.ja').title = tafel.querySelector('small').textContent = zurueck ? 'Oder einfach weiterspielen, es kommt beim ersten Klick wieder.' : finger ? 'Zurück geht es jederzeit oben rechts.' : 'Zurück geht es jederzeit mit Esc oder oben rechts.';
    tafel.addEventListener('mousedown', e => e.preventDefault()); // Die Tastatur bleibt beim Spiel
    tafel.querySelector('.ja').onclick = () => { zurueck = false; weg(); rein(); nachher() };
    tafel.querySelector('.nein').onclick = () => { zurueck = false; setze(MERK, false); weg(); nachher() };
    tafel.prepend(stil); if (platz === document.body) platz.append(tafel); else { tafel.className = 'leiste'; platz.before(tafel) }
  }
  // Fährt man zu Factory Sim, geht es auch dort im Vollbild weiter
  return { geht, an, schalten, lausche, angebot, zuFactorySim: () => { if (an()) setze(FSIM, true) } };
})();
