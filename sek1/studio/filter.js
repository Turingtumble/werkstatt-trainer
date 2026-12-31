// Filter auf der Startseite: Suchfeld, Thema, Für wen. Zeigt Spiele, Missionen, Fachräume und Übungen und öffnet sie direkt.
// Daten: liste.js (Spiele, Feld kann), inhalte.js (weitere Inhalte), stufen.js (Fachräume, aus dem Schulgelände erzeugt), suche.js (Suchwörter).
// Die Auswahl steht in der Adresse: ../?q=pythagoras&fuer=tm lässt sich als Link an eine Klasse geben.
(() => {
  const FUER = [['', 'Für alle'], ['gl', 'Grundlagen'], ['tm', '🔧 Technische Mathematik'], ['os', '🎓 Oberstufe, FHR']];
  const ARTEN = [['spiel', 'Spiele und Missionen'], ['raum', 'Fachräume im Schulgelände'], ['uebung', 'Kurze Übungen']];
  const alle = new URLSearchParams(location.search).has('alle'), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const Z = INHALTE.zusatz, W = new Map();
  for (const s of STUFEN.stufen) W.set(s.id, { ...s, thema: 'k' + s.k, fuer: ['gl', 'tm', 'os'].filter(f => s[f]), worte: SUCHE.teile(s.name + ' ' + (SUCHWORTE[s.id] || '')) });
  for (const id in Z) W.set(id, { ...Z[id], id, thema: id, worte: SUCHE.teile(Z[id].name + ' ' + Z[id].worte) });

  // Alle Inhalte in einer Form: kann = [Kennung, wo genau]
  const inhalte = [];
  const dazu = e => inhalte.push({ ...e, kann: Object.entries(e.kann), worte: SUCHE.teile([e.name, e.thema, e.suchworte].join(' ')), text: SUCHE.teile(e.satz) });
  for (const s of STUDIO.spiele) {
    if (s.versteckt && !alle) continue;
    const kann = { ...s.kann };
    if (s.id === 'block') for (const x of STUFEN.stufen) if (x.block) kann[x.id] = (x.block.length > 1 ? 'Aufträge ' : 'Auftrag ') + x.block.map(a => a.replace(/ und /, ', ').split(':')[0]).join(', ');
    if (Object.keys(kann).length) dazu({ art: 'spiel', name: s.name, satz: s.satz, kurz: (/^.*?[.!?](?= |$)/.exec(s.satz) || [s.satz])[0], thema: s.thema, suchworte: s.mit ? 'koop mehrspieler zusammen zweit gemeinsam' : '', bild: s.id, link: 'spiel.html?s=' + s.id, kann, marke: s.tasten ? s.geraet || 'nur mit Tastatur' : '' });
  }
  for (const e of INHALTE.liste) if (STUFEN.live.includes(e.id)) dazu({ ...e, art: e.art === 'mission' ? 'spiel' : e.art, suchworte: e.worte });
  if (STUFEN.direkt) for (const s of STUFEN.stufen) if (s.raum) dazu({ art: 'raum', name: s.name, satz: (s.raum[1] === s.name ? '' : s.raum[1] + '. ') + 'Schritt für Schritt erklärt, etwa 10 bis 15 Minuten.', link: 'spiel.html?s=schule&raum=' + s.id, kann: { [s.id]: '' }, wo: s.wo, stufe: s });

  // f = { q, thema, fuer } → [{ inhalt, treffer: [[Kennung, wo genau]], punkte }]
  function finde(f) {
    const frage = SUCHE.worte(f.q);
    const lauf = grob => inhalte.map(e => {
      let k = e.kann.filter(([id]) => { const w = W.get(id); return (!f.thema || w.thema === f.thema) && (!f.fuer || (e.fuer || w.fuer).includes(f.fuer)) });
      if (!k.length) return null;
      let imNamen = false, vorn = 0;
      if (frage.length) {
        const gemeint = id => SUCHE.alle(frage, SUCHE.teile(W.get(id).name + ' ' + id), grob), passt = k.filter(([id]) => SUCHE.alle(frage, W.get(id).worte, grob));
        imNamen = SUCHE.alle(frage, e.worte, grob) || (!grob && frage.every(w => w.length >= 4) && SUCHE.alle(frage, e.text, false));
        if (!passt.length && !imNamen) return null;
        vorn = passt.some(x => !x[1] && gemeint(x[0])) || SUCHE.alle(frage, SUCHE.teile(e.name), grob) ? 4 : 0;
        if (passt.length) k = passt; else k = k.filter(x => !x[1]).concat(k.filter(x => x[1]));
      }
      return { e, k, punkte: vorn + (k.some(x => !x[1]) ? 2 : 0) + (e.fuer && f.fuer === 'os' ? 1 : 0) + (k.some(([id]) => Z[id]) ? 1 : 0) + (vorn && e.art === 'raum' ? 1 + (SUCHE.alle(frage, [SUCHE.teile(e.name)[0], ...SUCHE.teile(e.stufe.id)], grob) ? 1 : 0) : 0) };   // der Fachraum, der genau so heißt, steht oben
    }).filter(Boolean).sort((a, b) => b.punkte - a.punkte);
    let l = lauf(false); if (!l.length && frage.length && !bekannt(f.q, false)) l = lauf(true);   // Tippfehler nur raten, wenn das Wort sonst nichts bedeutet
    return l;
  }
  // Gibt es das gesuchte Thema, nur noch kein Spiel dazu?
  const bekannt = (q, grob) => { const frage = SUCHE.worte(q); for (const w of W.values()) if (frage.length && SUCHE.alle(frage, w.worte, grob)) return w.name; return '' };

  const box = document.getElementById('filter'), themen = [...STUFEN.kapitel.map(K => ['k' + K.k, K.name]), ...Object.keys(Z).map(id => [id, Z[id].name])].filter(([t]) => inhalte.some(e => e.kann.some(([id]) => W.get(id).thema === t)));
  const opt = l => l.map(([w, n]) => `<option value="${w}">${n}</option>`).join('');
  box.innerHTML = `<form role="search" class="fl"><label class="fl-q">Was möchtest du üben?<input type="search" name="q" placeholder="zum Beispiel Pythagoras" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" maxlength="60"></label>
<label><span>Thema</span><select name="thema"><option value="">Alle Themen</option>${opt(themen)}</select></label><label><span>Für wen?</span><select name="fuer">${opt(FUER)}</select></label></form><div class="fl-kopf" hidden><b role="status"></b><button type="button">✕ Alles zeigen</button></div><div class="fl-liste"></div>`;
  const F = box.querySelector('form'), kopf = box.querySelector('.fl-kopf'), liste = box.querySelector('.fl-liste'), wahl = () => ({ q: F.q.value.trim(), thema: F.thema.value, fuer: F.fuer.value }), aktiv = f => !!(f.q || f.thema || f.fuer);

  function zeile({ e, k }, f) {
    const orte = k.slice(0, 3).map(([id, wo]) => e.art === 'raum' ? '' : wo ? `<b>${esc(W.get(id).name)}:</b> ${esc(wo)}` : `<b>${esc(W.get(id).name)}</b>`).filter(Boolean), mehr = k.length - 3;
    const s = e.stufe, betrieb = s && (f.fuer === 'tm' || f.fuer === 'os') && s[f.fuer];
    return `<a class="fl-z" href="${e.link}">${e.bild ? `<img src="studio/bild/${e.bild}.jpg?${(window.BILDSTAND || {})[e.bild] || 0}" alt="" width="96" height="54" loading="lazy">` : `<span class="fl-ic" aria-hidden="true">${e.art === 'raum' ? '🚪' : '✏️'}</span>`}<span class="fl-t"><strong>${esc(e.name)}</strong><span>${esc(e.kurz || e.satz)}</span>${orte.length ? `<small>${orte.join(' · ')}${mehr > 0 ? ` · und ${mehr === 1 ? 'ein weiteres Thema' : mehr + ' weitere Themen'}` : ''}</small>` : ''}${betrieb ? `<small><b>${f.fuer === 'tm' ? 'Im Betrieb' : 'In der Oberstufe'}:</b> ${esc(betrieb)}</small>` : ''}${e.wo ? `<small>${esc(e.wo)}</small>` : ''}${e.marke && typeof e.marke === 'string' ? `<small class="fl-g">${esc(e.marke)}</small>` : ''}</span></a>`;
  }
  let gezeigt = '';
  function zeige() {
    // Beim Tippen auf einen Treffer verliert das Suchfeld den Fokus und meldet „geändert“. Würde die Liste dann neu gebaut, ginge der Tipp ins Leere.
    const f = wahl(), an = aktiv(f), jetzt = JSON.stringify(f); if (jetzt === gezeigt) return; gezeigt = jetzt; document.body.classList.toggle('gefiltert', an); kopf.hidden = !an;
    const u = new URLSearchParams(location.search); for (const n of ['q', 'thema', 'fuer']) f[n] ? u.set(n, f[n]) : u.delete(n);
    try { history.replaceState(null, '', location.pathname + (String(u) ? '?' + u : '') + (an ? '' : location.hash)); an ? sessionStorage.setItem('studio-filter', JSON.stringify(f)) : sessionStorage.removeItem('studio-filter') } catch (e) { }
    if (!an) { liste.innerHTML = ''; return }
    const l = finde(f), st = kopf.querySelector('b'); st.textContent = l.length === 1 ? '1 Treffer' : l.length + ' Treffer';
    if (l.length) return void (liste.innerHTML = ARTEN.map(([a, n]) => [n, l.filter(x => x.e.art === a)]).filter(x => x[1].length).sort((a, b) => b[1][0].punkte - a[1][0].punkte).map(([n, t]) => `<section><h2>${n}</h2>${t.map(x => zeile(x, f)).join('')}</section>`).join(''));
    const ohne = f.q && (f.thema || f.fuer) && finde({ q: f.q, thema: '', fuer: '' }).length, name = f.q && (bekannt(f.q, false) || bekannt(f.q, true));
    liste.innerHTML = `<p class="fl-leer">${ohne ? `Mit dieser Auswahl gibt es nichts, ohne Thema und Zielgruppe aber ${ohne} Treffer.` : name ? `Zu „${esc(name)}“ gibt es noch nichts.` : 'Dazu haben wir nichts gefunden. Versuch es mit einem anderen Wort oder wähle ein Thema.'}</p>${ohne ? '<button type="button" class="fl-ohne">Diese Treffer zeigen</button>' : ''}`;
    const o = liste.querySelector('.fl-ohne'); if (o) o.onclick = () => { F.thema.value = F.fuer.value = ''; zeige() };
  }
  F.addEventListener('input', zeige); F.addEventListener('change', zeige);
  F.addEventListener('submit', e => { e.preventDefault(); F.q.blur() });   // Handy: Tastatur weg, Treffer sichtbar
  kopf.querySelector('button').onclick = () => { F.reset(); F.q.value = F.thema.value = F.fuer.value = ''; zeige(); F.q.focus({ preventScroll: true }) };
  // Auswahl aus der Adresse. Wer aus einem Spiel zurückkommt, sieht seine Treffer wieder
  const u = new URLSearchParams(location.search); let f = { q: u.get('q') || '', thema: u.get('thema') || '', fuer: u.get('fuer') || '' };
  if (!aktiv(f) && /\/spiel\.html/.test(document.referrer)) try { f = { ...f, ...JSON.parse(sessionStorage.getItem('studio-filter')) } } catch (e) { }
  F.q.value = f.q.slice(0, 60); for (const n of ['thema', 'fuer']) if ([...F[n].options].some(o => o.value === f[n])) F[n].value = f[n];
  zeige();
  window.FILTER = { finde, inhalte, W, themen };   // für die Prüfung
})();
