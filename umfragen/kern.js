/* Umfragen: gemeinsamer Kern für Umfrage- und Auswertungsseite.
   Fragen: <id>.json in diesem Ordner (GitHub). Antworten: Schulserver (nur dort). */
(function(){
'use strict';
var SERVER = 'https://hbk-digital.de/I40/umfragen/api.php';
var q = new URLSearchParams(location.search);
/* Nur für den lokalen Test: ?server=http://127.0.0.1:8800/api.php */
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && q.get('server')) SERVER = q.get('server');

var ANREDE = {
  ihr: { pflicht:'Bitte antippen.', pflichtSkala:'Bitte bei allen etwas antippen.', frei:'freiwillig',
         senden:'Antwort absenden', sendet:'Wird gesendet …', fehlt:'Es fehlt noch etwas. Die Stelle ist rot markiert.',
         danke:'Eure Antwort ist angekommen.', dankeText:'Danke! Wir werten die Umfrage gemeinsam aus.',
         aendern:'Antwort ändern', aendernText:'(ersetzt die alte, zählt nicht doppelt)',
         netz:'Keine Verbindung zum Server. Eure Antworten bleiben auf dem Gerät. Bitte WLAN prüfen und noch einmal tippen.',
         zu:'Die Umfrage ist geschlossen.', zuText:'Danke fürs Vorbeischauen.', ohneName:'Ohne Namen: Ihr gebt keinen Namen ein.',
         andere:'Was meint ihr?', max:function(n){ return 'Höchstens ' + n + ' ankreuzen.'; }, mehr:'Mehrere möglich.' },
  du:  { pflicht:'Bitte antippen.', pflichtSkala:'Bitte bei allen etwas antippen.', frei:'freiwillig',
         senden:'Antwort absenden', sendet:'Wird gesendet …', fehlt:'Es fehlt noch etwas. Die Stelle ist rot markiert.',
         danke:'Deine Antwort ist angekommen.', dankeText:'Danke! Wir werten die Umfrage gemeinsam aus.',
         aendern:'Antwort ändern', aendernText:'(ersetzt die alte, zählt nicht doppelt)',
         netz:'Keine Verbindung zum Server. Deine Antworten bleiben auf dem Gerät. Bitte WLAN prüfen und noch einmal tippen.',
         zu:'Die Umfrage ist geschlossen.', zuText:'Danke fürs Vorbeischauen.', ohneName:'Ohne Namen: Du gibst keinen Namen ein.',
         andere:'Was meinst du?', max:function(n){ return 'Höchstens ' + n + ' ankreuzen.'; }, mehr:'Mehrere möglich.' },
  Sie: { pflicht:'Bitte auswählen.', pflichtSkala:'Bitte bei allen etwas auswählen.', frei:'freiwillig',
         senden:'Antwort absenden', sendet:'Wird gesendet …', fehlt:'Es fehlt noch etwas. Die Stelle ist rot markiert.',
         danke:'Ihre Antwort ist angekommen.', dankeText:'Vielen Dank! Die Ergebnisse besprechen wir gemeinsam.',
         aendern:'Antwort ändern', aendernText:'(ersetzt die alte, zählt nicht doppelt)',
         netz:'Keine Verbindung zum Server. Ihre Antworten bleiben auf dem Gerät. Bitte WLAN prüfen und erneut senden.',
         zu:'Die Umfrage ist geschlossen.', zuText:'Vielen Dank für Ihr Interesse.', ohneName:'Ohne Namen: Sie geben keinen Namen ein.',
         andere:'Was meinen Sie?', max:function(n){ return 'Höchstens ' + n + ' auswählen.'; }, mehr:'Mehrere möglich.' }
};

function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
/* sehr kleines Markdown: **fett**, Leerzeile = Absatz, Zeilenumbruch */
function md(s){
  return String(s || '').split(/\n\s*\n/).map(function(p){
    return '<p>' + esc(p).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>') + '</p>';
  }).join('');
}
function opt(o){ return typeof o === 'string' ? { t:o, d:'' } : { t:o.t || '', d:o.d || '' }; }
function uid(){ var u = q.get('u') || ''; return /^[a-z0-9-]{3,48}$/.test(u) ? u : ''; }
function ladeDef(u){
  return fetch(u + '.json', { cache:'no-cache' }).then(function(r){ if (!r.ok) throw new Error('fehlt'); return r.json(); });
}
function post(daten){
  return fetch(SERVER, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(daten), cache:'no-store' })
    .then(function(r){ return r.json().catch(function(){ return { fehler:'Server antwortet nicht richtig (' + r.status + ').' }; }); });
}
function speicher(k, v){ try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch(e){} }
function hol(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }

window.UMF = { SERVER:SERVER, ANREDE:ANREDE, esc:esc, md:md, opt:opt, uid:uid, ladeDef:ladeDef, post:post, speicher:speicher, hol:hol };
})();
