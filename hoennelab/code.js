// Spielcode: Welt (S Schule, W Werk), je Thema zwei Zeichen, am Ende ein Prüfzeichen. Beispiel S-017 … Die Auswahl steckt im Code selbst, es gibt keinen Server.
// Ohne O, I, L, Y und Selbstlaute, damit sich nichts verwechseln lässt und keine Wörter entstehen. 29 Zeichen (Primzahl): Das Prüfzeichen merkt jeden einzelnen Tippfehler und jedes vertauschte Nachbarpaar.
window.SPIELCODE = (() => {
  const Z = '0123456789BCDFGHJKMNPQRSTVWXZ', MAX = 8, finde = (w, n) => KATALOG[w].themen.find(t => t.n === n);
  const pruef = (w, z) => { let s = w === 'S' ? 3 : 11; [...z].forEach((c, i) => { s += (i + 2) * Z.indexOf(c) }); return Z[s % 29] };
  const mache = (w, nummern) => { const z = nummern.map(n => Z[Math.floor(n / 29)] + Z[n % 29]).join(''); return w + z + pruef(w, z) };
  const zeige = c => c[0] + '-' + c.slice(1).replace(/(.{4})(?=.{2})/g, '$1 ');
  // → { welt, code, themen } oder { fehler }
  function lies(text) {
    const c = String(text).toUpperCase().replace(/[\s\-–_.]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'), w = c[0], z = c.slice(1, -1);
    if (!c) return { fehler: 'Gib den Code ein, den du von deiner Lehrkraft hast.' };
    if (w !== 'S' && w !== 'W') return { fehler: 'Ein Spielcode beginnt mit S oder W. Schau noch einmal auf das erste Zeichen.' };
    if (c.length < 4 || c.length % 2 || c.length > 2 + 2 * MAX) return { fehler: 'Da fehlt ein Zeichen, oder es ist eins zu viel.' };
    if ([...c.slice(1)].some(x => !Z.includes(x)) || pruef(w, z) !== c.at(-1)) return { fehler: 'Dieser Code stimmt nicht ganz. Vergleich ihn Zeichen für Zeichen.' };
    const themen = z.match(/../g).map(p => finde(w, Z.indexOf(p[0]) * 29 + Z.indexOf(p[1])));
    if (themen.some(t => !t)) return { fehler: 'Diesen Code gibt es nicht. Frag deine Lehrkraft nach einem neuen.' };
    return { welt: w, code: c, themen };
  }
  return { Z, MAX, mache, zeige, lies };
})();
