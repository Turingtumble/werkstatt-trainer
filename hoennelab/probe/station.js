// Probe für den Einstieg: eine Station, drei Handgriffe, ein Finger (Klick, Tippen oder Leertaste).
//   1 Klappe: antippen stellt sie um.   2 Wurfarm: halten spannt, loslassen wirft.   3 Bremse: halten bremst.
// Ohne Erklärtext: Ein Finger macht jeden Handgriff einmal vor, dann ist man dran. Schwerer wird es nur durch Treffer, nach Fehlern wieder leichter.
// Wird es zu viel, übernimmt die Automatik dieselben Handgriffe. Zum Schluss (Z.kette) geht eine rote Kugel von Hand durch alle drei Stellen.
// schritt(dt) rechnet das Spiel, male() zeichnet es. Beides ist getrennt, damit Prüfungen ohne Bild laufen können.
import * as T from './three.module.min.js';
const $ = i => document.getElementById(i), V = (x, y, z = 0) => new T.Vector3(x, y, z), zufall = (a, b) => a + Math.random() * (b - a), klemme = (x, a, b) => Math.min(b, Math.max(a, x));
const RUHIG = matchMedia('(prefers-reduced-motion: reduce)').matches, FINGER = matchMedia('(pointer: coarse)').matches;
const F = { wand: 0x1173d4, boden: 0x0a4c98, hell: 0xffffff, tinte: 0x14202c, gelb: 0xf7b500, rot: 0xff4b2b, stahl: 0xc9d5de };

// ---------- Ton: kurze gezupfte Töne einer Fünftonleiter, damit auch viele zugleich gut klingen
let AC = null, laut = true; const LEITER = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
function ton(stufe, d = .22, g = .12, art = 'triangle') {
  if (!AC || !laut || AC.state !== 'running') return; const t = AC.currentTime, o = AC.createOscillator(), a = AC.createGain();
  o.type = art; o.frequency.value = 220 * 2 ** (LEITER[klemme(stufe, 0, 10)] / 12); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(AC.destination); o.start(t); o.stop(t + d);
}
function boing() { if (!AC || !laut || AC.state !== 'running') return; const t = AC.currentTime, o = AC.createOscillator(), a = AC.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(95, t + .32); a.gain.setValueAtTime(.13, t); a.gain.exponentialRampToValueAtTime(.0001, t + .36); o.connect(a).connect(AC.destination); o.start(t); o.stop(t + .38) }
function rums(g = .2) { if (!AC || !laut || AC.state !== 'running') return; const t = AC.currentTime, o = AC.createOscillator(), a = AC.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(40, t + .18); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0001, t + .22); o.connect(a).connect(AC.destination); o.start(t); o.stop(t + .24) }

// ---------- Bühne
const bild = $('bild'); let R; try { R = new T.WebGLRenderer({ canvas: bild, antialias: true, powerPreference: 'high-performance' }) } catch (e) { $('sagt').textContent = 'Dieses Gerät kann die Station nicht zeigen. Wähl oben Schule oder Werk.'; throw e }
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.22; let schaerfe = Math.min(devicePixelRatio, 2); R.setPixelRatio(schaerfe);
const B = new T.Scene(), K = new T.PerspectiveCamera(28, 1, 1, 160); B.background = new T.Color(F.wand); B.fog = new T.Fog(F.wand, 60, 130);
{ // Umgebung für Glanzlichter: drei helle Flächen in einem blauen Raum
  const u = new T.Scene(), kiste = (c, s, p, i = 1) => { const m = new T.Mesh(new T.BoxGeometry(...s), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(...p); u.add(m) };
  kiste(0x2f7fce, [30, 20, 30], [0, 0, 0], .75); kiste(0xffffff, [9, .2, 6], [-3, 9, 4], 9); kiste(0xfff0d0, [.2, 7, 5], [-13, 3, 6], 5); kiste(0xffffff, [5, 2, .2], [7, 5, 13], 4);
  const pm = new T.PMREMGenerator(R); B.environment = pm.fromScene(u, .03).texture; B.environmentIntensity = .62; pm.dispose();
}
const sonne = new T.DirectionalLight(0xfff1d8, 2.7); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); sonne.shadow.radius = 5; sonne.shadow.bias = -.0006; sonne.shadow.normalBias = .03; Object.assign(sonne.shadow.camera, { left: -13, right: 13, top: 11, bottom: -9, near: 1, far: 50 }); B.add(sonne, sonne.target);
const stoff = (c, r = .55, m = 0, mehr = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...mehr });
const M = { hell: stoff(F.hell, .6), tinte: stoff(F.tinte, .45), gelb: stoff(F.gelb, .22), blau: stoff(F.boden, .8), wand: stoff(F.wand, .9), stahl: stoff(F.stahl, .3, .5), rot: stoff(F.rot, .4), stern: stoff(F.rot, .18, 0, { emissive: F.rot, emissiveIntensity: .35 }), dunkel: new T.MeshBasicMaterial({ color: 0x0a121a }) };
// Kasten mit gefasten Kanten, damit das Licht an den Kanten hängen bleibt
const gemerkt = new Map(); function kasten(b, h, t, r = .09) {
  const k = [b, h, t, r].join(); if (gemerkt.has(k)) return gemerkt.get(k); const s = new T.Shape(), x = b / 2 - r, y = h / 2 - r, q = Math.min(r * 1.5, x, y);
  s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.quadraticCurveTo(x, -y, x, -y + q); s.lineTo(x, y - q); s.quadraticCurveTo(x, y, x - q, y); s.lineTo(-x + q, y); s.quadraticCurveTo(-x, y, -x, y - q); s.lineTo(-x, -y + q); s.quadraticCurveTo(-x, -y, -x + q, -y);
  const g = new T.ExtrudeGeometry(s, { depth: t - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, -t / 2 + r); gemerkt.set(k, g); return g;
}
const teil = (g, m, x = 0, y = 0, z = 0, wohin = B) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; wohin.add(o); return o };
const walze = (r, h, n = 36) => new T.CylinderGeometry(r, r, h, n), kugel = new T.SphereGeometry(.36, 32, 20), wuerfel = kasten(.64, .64, .64, .07);
const BODEN = -1.9, WO = [0, 18, 37];
{ const w = teil(new T.PlaneGeometry(150, 70), M.wand, 18, 20, -4.2), b = teil(new T.PlaneGeometry(170, 90), M.blau, 18, BODEN, 37); b.rotation.x = -Math.PI / 2; w.castShadow = b.castShadow = false;
  const n = 58, p = new T.InstancedMesh(kasten(.5, 30, .5, .12), M.wand, n), m = new T.Matrix4(); for (let i = 0; i < n; i++) { m.makeTranslation(-48 + i * 2.35, 12, -4.15); p.setMatrixAt(i, m) } p.receiveShadow = true; B.add(p) }
function rad(x, y, r, zaehne, z = -3.3) { // Zahnrad an der Wand: steht, bis die Automatik läuft
  const s = new T.Shape(), n = zaehne * 4; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, q = i % 4 < 2 ? r : r * .84; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q) }
  for (let i = 0; i < 5; i++) { const l = new T.Path(), a = i / 5 * Math.PI * 2; l.absarc(Math.cos(a) * r * .5, Math.sin(a) * r * .5, r * .18, 0, Math.PI * 2, true); s.holes.push(l) }
  const o = teil(new T.ExtrudeGeometry(s, { depth: .35, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2, curveSegments: 14 }), M.hell, x, y, z); const nabe = teil(walze(r * .16, .6), M.tinte, 0, 0, .3, o); nabe.rotation.x = Math.PI / 2; o.userData.tempo = 1 / r; return o;
}
function gleis(punkte, stuetzen = []) { // zwei Schienen mit Schwellen; die Kurve läuft in der Mitte
  const c = new T.CatmullRomCurve3(punkte.map(p => V(...p)), false, 'centripetal'); c.L = c.getLength();
  for (const z of [-.24, .24]) teil(new T.TubeGeometry(new T.CatmullRomCurve3(punkte.map(p => V(p[0], p[1] - .3, z)), false, 'centripetal'), 48, .07, 10), M.hell);
  const n = Math.floor(c.L / .8); for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), t = c.getTangentAt(i / n), s = teil(kasten(.14, .1, .78, .03), M.tinte, p.x, p.y - .42, 0); s.rotation.z = Math.atan2(t.y, t.x) }
  for (const u of stuetzen) { const p = c.getPointAt(u), h = p.y - .45 - BODEN; teil(kasten(.24, h, .24, .05), M.tinte, p.x, BODEN + h / 2, -.1) } return c;
}
function lampen(x, y, n) { const l = []; teil(kasten(n * .62 + .3, .66, .3, .1), M.tinte, x, y, -.9); for (let i = 0; i < n; i++) { const m = stoff(0x40566b, .3, 0, { emissive: F.gelb, emissiveIntensity: 0 }); l.push(teil(new T.SphereGeometry(.2, 20, 14), m, x + (i - (n - 1) / 2) * .62, y, -.72)) } return l }

// ---------- Funken: kleine Plättchen bei Treffern
const FN = 180, funke = new T.InstancedMesh(new T.BoxGeometry(.13, .13, .04), new T.MeshStandardMaterial({ roughness: .4 }), FN), fd = Array.from({ length: FN }, () => ({ t: 0, p: V(0, -99), v: V(0, 0), r: V(0, 0) })); funke.frustumCulled = false; let fi = 0; for (let i = 0; i < FN; i++) funke.setColorAt(i, new T.Color(i % 3 ? F.gelb : F.hell)); B.add(funke);
const spritz = (x, y, n = 9) => { for (let i = 0; i < (RUHIG ? 3 : n); i++) { const f = fd[fi = (fi + 1) % FN]; f.t = zufall(.5, .9); f.p.set(x, y, .5); f.v.set(zufall(-3, 3), zufall(2, 6), zufall(0, 3)); f.r.set(zufall(0, 6), zufall(0, 6), 0) } };
const schweif = p => { if (RUHIG || Z.serie < 3 || Math.random() > .5) return; const f = fd[fi = (fi + 1) % FN]; f.t = .35; f.p.copy(p); f.v.set(zufall(-.6, .6), zufall(0, 1.4), 0) };
// Nachfedern: getroffene Dinge zucken kurz
const federn = new Map(), zuck = (...o) => o.forEach(x => federn.set(x, 1));

// ---------- Teile (Kugeln und Kisten) aus einem Vorrat
const vorrat = { rund: [], eckig: [] }; function hole(art) { const o = vorrat[art].pop() || teil(art === 'rund' ? kugel : wuerfel, art === 'rund' ? M.gelb : M.hell); o.visible = true; o.scale.setScalar(1); o.rotation.set(0, 0, 0); return { o, art, s: 0, v: 4.5, weg: null, fliegt: null, t: 0 } } const stern = () => { const t = hole('rund'); t.stern = true; t.o.material = M.stern; return t }, lege = t => { t.o.visible = false; if (t.stern) t.o.material = M.gelb; vorrat[t.art].push(t.o) };
function fliege(t, dt) { // freier Fall mit einem oder zwei Hüpfern, dann weg
  const f = t.fliegt, p = t.o.position; f.y -= 16 * dt; p.addScaledVector(f, dt); t.o.rotation.z -= f.x * dt * 2; t.o.rotation.x += f.z * dt * 2; if (p.y < BODEN + .36 && f.y < 0) { p.y = BODEN + .36; if (f.y < -2) ton(0, .09, .05, 'sine'); f.y *= -.42; f.x *= .7; f.z *= .7 } t.t += dt; if (t.t > 1.8) t.o.scale.setScalar(Math.max(.01, 1 - (t.t - 1.8) * 4)); return t.t < 2.05 }

// ---------- Ablauf
const Z = { stelle: 0, lampe: 0, fehler: 0, phase: 'hand', seit: 0, fertig: false, los: false, serie: 0, lang: 0, pech: 0, kette: false, ruhe: 0 }, hand = { unten: false, seit: 0 };
const sag = t => { $('sagt').textContent = t }; const ST = []; let wackel = 0, stoss = 0, lupe = 0;
function zahl(x, y) { // die Serie fliegt am Ort des Treffers hoch
  if (Z.serie < 2) return; const e = $('serie'), p = V(x, y + 1, 0).project(K); e.textContent = Z.serie + '×'; e.style.left = klemme((p.x + 1) * 50, 12, 88) + '%'; e.style.top = klemme((1 - p.y) / 2 * bild.clientHeight, 130, bild.clientHeight - 120) + 'px'; e.style.fontSize = Math.min(44 + Z.serie * 5, 110) + 'px'; e.classList.remove('hoch'); void e.offsetWidth; e.classList.add('hoch');
}
function treffer(s, x, y, t) {
  if (Z.phase !== 'hand' && Z.phase !== 'zuviel' || s !== ST[Z.stelle]) return; Z.serie++; Z.lang = Math.max(Z.lang, Z.serie); Z.pech = 0; stoss = .025 + Math.min(Z.serie, 10) * .004; ton(Math.min(Z.serie, 10), .32, .14); if (Z.serie > 3) ton(Math.min(Z.serie, 10) - 2, .32, .07); if (Z.serie > 6) rums(.16); spritz(x, y, 7 + Math.min(Z.serie, 12) * 2); zahl(x, y); if (Z.phase !== 'hand') return;
  finger.kann[Z.stelle] = true; if (Z.kette) { if (t) { Z.phase = 'durch'; Z.seit = 0; lupe = .5; spritz(x, y, 40) } return }
  const l = s.lampen[Z.lampe]; l.material.emissiveIntensity = 2.2; l.material.color.set(F.gelb); zuck(l); Z.lampe++; if (Z.lampe >= s.lampen.length) { Z.phase = 'zuviel'; Z.seit = 0; lupe = .5; zuck(...s.lampen); spritz(x, y, 40); sag('Jetzt wird es zu schnell für die Hand. Schalte die Automatik ein.') }
}
function daneben() { if (Z.phase === 'hand') { Z.fehler++; Z.pech++ } Z.serie = 0; boing(); rums(.12); wackel = RUHIG ? 0 : .12 }
function automatik() { if (Z.phase !== 'zuviel' || Z.seit < .9) return; const s = ST[Z.stelle]; Z.phase = 'auto'; Z.seit = 0; s.auto = true; $('auto').hidden = true; sag('Die Automatik macht deine Handgriffe weiter.'); stoss = .07; [0, 2, 4, 5].forEach((n, i) => setTimeout(() => ton(n + 2, .35, .13), i * 85)); spritz(s.x, 4, 30) }
function beginn() { const s = ST[Z.stelle]; Z.phase = 'hand'; Z.seit = 0; Z.lampe = 0; Z.pech = 0; Z.ruhe = 0; finger.demo = Z.kette ? null : 0; s.start(); sag(s.hinweis) }
function weiter() {
  Z.stelle++; if (Z.stelle > 2) { if (!Z.kette) { Z.kette = true; Z.stelle = 0; ST.forEach(s => { s.leer() }) } else { Z.phase = 'ende'; Z.fertig = true; ST.forEach(s => { s.leer(); s.auto = true }); stoss = .1; sag(''); ende(); return } } else if (Z.kette) ST[Z.stelle - 1].leer();
  beginn();
}

// ---------- Der Finger: macht vor, erinnert nach langem Zögern oder drei Fehlern, und tippt gelb weiter, sobald die Automatik läuft
const finger = { demo: null, kann: [false, false, false], schlag: 0, unten: null, da: null, gelb: null, fest: false };
function zeigeFinger(dt) {
  const s = ST[Z.stelle]; let da = false, unten = false, gelb = false; finger.schlag -= dt;
  if (Z.phase === 'auto') { da = gelb = true; unten = finger.schlag > 0 }
  else if (Z.phase === 'hand') {
    Z.ruhe = hand.unten ? 0 : Z.ruhe + dt;
    if (finger.demo !== null) { finger.demo += dt; da = true; unten = s.vormachen(finger.demo) } else if (!finger.kann[Z.stelle] && !hand.unten || Z.ruhe > 5 || Z.pech > 2 && !hand.unten) { da = true; const t = performance.now() / 1000 % (Z.stelle ? 1.5 : .85); unten = Z.stelle ? t > .45 && t < 1.25 : t > .6 }
  }
  const fest = Z.phase === 'hand' && !hand.unten && finger.demo === null && (Z.pech > 3 || Z.ruhe > 9); if (fest !== finger.fest) { finger.fest = fest; $('hilf').textContent = fest ? s.hilfe : '' }
  const f = $('finger').classList; for (const [k, w] of [['da', da], ['unten', unten], ['gelb', gelb]]) if (finger[k] !== w) f.toggle(k, finger[k] = w);
}

// ---------- 1 Klappe
ST.push((() => {
  const x = WO[0], ein = gleis([[-12.5, 6.85], [-8.5, 5.7], [-5, 4.7], [-2, 3.75], [-.4, 3.3]], [.16, .46, .75]), hoch = gleis([[1, 3.02], [2.4, 2.84], [4, 2.66], [5.6, 2.5]], [.55]), tief = gleis([[.75, 2.35], [1.5, 1.35], [2.6, .45], [4, .12], [5.6, 0]], [.72]), start = V(-.4, 3.3);
  teil(kasten(.34, 5, .34, .06), M.tinte, -.35, BODEN + 2.3, -.45); const dreh = new T.Group(); dreh.position.set(-.35, 3, 0); B.add(dreh); teil(kasten(1.45, .2, .8, .07), M.gelb, .68, 0, 0, dreh); const lager = teil(walze(.26, 1.1), M.tinte, 0, 0, 0, dreh); lager.rotation.x = Math.PI / 2;
  // Haus mit zwei Öffnungen: was hineingehört, zeigt die Form
  const ho = teil(kasten(3.4, 2.5, 2.6, .14), M.hell, 7.4, 3.05, -.2), hu = teil(kasten(3.4, 2.9, 2.6, .14), M.hell, 7.4, BODEN + 1.45 - .02 + .25, -.2); const e1 = teil(kasten(.2, 1.15, 1.15, .05), M.dunkel, 5.68, 2.55, 0), e2 = teil(walze(.6, .2), M.dunkel, 5.68, .02, 0); e2.rotation.z = Math.PI / 2; e1.castShadow = e2.castShadow = false;
  const so = teil(kasten(1.3, 1.3, .24, .08), M.tinte, 7.4, 3.05, 1.12), sp = teil(kasten(.8, .8, .3, .06), M.hell, 7.4, 3.05, 1.2); const s2 = teil(walze(.74, .24), M.tinte, 7.4, .0, 1.12), s3 = teil(new T.SphereGeometry(.47, 28, 18), M.gelb, 7.4, 0, 1.15); s2.rotation.x = Math.PI / 2;
  const s = { x, mitte: [.35, 1.75], breit: 13.4, hoch: 9.9, lampen: lampen(2.6, 5.5, 7), raeder: [rad(-3, 1.1, 1.5, 12), rad(-.55, .05, 1, 8)], auto: false, hinweis: 'Tippen stellt die Klappe um. Kugeln nach unten, Kisten geradeaus.', hilfe: 'Rundes nach unten, Eckiges geradeaus', k: 0, stellung: 1, teile: [], bis: .2, nr: 0, letzte: [],
    start() { s.stellung = 1; s.k = Z.kette ? 7 : 0; s.bis = .1 }, vormachen() { const t = s.teile[0]; if (!t || t.s < ein.L - 3.2) return false; if (t.s < ein.L - 2.2) { if (s.stellung) s.druck(); return true } if (t.s > ein.L - 1.2 || t.weg !== null) finger.demo = null; return false }, druck() { if (!s.auto) { s.stellung = 1 - s.stellung; ton(1 + s.stellung, .08, .1, 'square') } }, los() { },
    schritt(dt, aktiv) {
      s.bis -= dt; if (s.bis <= 0 && (aktiv || s.auto)) {
        let art = Math.random() < .5 ? 'rund' : 'eckig'; if (!s.nr) art = 'eckig'; else if (s.nr === 1) art = 'rund'; else if (s.letzte.length > 1 && s.letzte.every(a => a === s.letzte[0])) art = s.letzte[0] === 'rund' ? 'eckig' : 'rund'; s.letzte = [...s.letzte.slice(-1), art]; s.nr++; const rot = Z.kette && !s.auto && s.nr % 5 === 4, t = rot ? stern() : hole(Z.kette && !s.auto ? 'eckig' : art); s.teile.push(t); s.bis = s.auto ? .27 : Z.phase === 'zuviel' ? .3 : Z.kette ? .62 : Math.max(.5, 1.9 * .84 ** s.k); if (!s.auto) ton(0, .1, .03 + Math.min(Z.serie, 8) * .006, 'sine')
      }
      const naechst = s.teile.find(t => t.weg === null && !t.fliegt); if (s.auto && naechst && naechst.s > ein.L - 1.1) { const w = naechst.art === 'rund' ? 1 : 0; if (w !== s.stellung) { s.stellung = w; finger.schlag = .09; ton(w ? 3 : 6, .06, .035, 'square') } }
      const ziel = s.stellung ? -.98 : -.13; dreh.rotation.z += (ziel - dreh.rotation.z) * Math.min(1, dt * 26);
      s.teile = s.teile.filter(t => {
        if (t.fliegt) { if (fliege(t, dt)) return true; lege(t); return false }
        const c = t.weg === null ? ein : t.weg ? tief : hoch, u = klemme(t.s / c.L, 0, 1), ta = c.getTangentAt(u); t.v = klemme(t.v + (-ta.y * 9 - t.v * .35) * dt, 2.6, s.auto ? 8 : 5.4 + Math.min(s.k, 9) * .28); t.s += t.v * dt; t.t += dt;
        if (t.s >= c.L) { if (t.weg === null) { t.weg = s.stellung; t.s = -1.25; t.von = t.o.position.clone() } else if ((t.art === 'rund') === !!t.weg) { if (!s.auto) s.k++; zuck(...t.weg ? [hu, s2, s3] : [ho, so, sp]); treffer(s, 5.5, t.weg ? .2 : 2.8, t.stern); if (s.auto && aktiv) ton(t.weg ? 2 : 5, .12, .05); lege(t); return false } else { t.fliegt = V(zufall(-6, -3), zufall(6, 9), zufall(3, 5)); t.t = 0; s.k = Math.max(0, s.k - 2); if (aktiv) daneben(); return true } }
        const c2 = t.weg === null ? ein : t.weg ? tief : hoch; if (t.s < 0 && t.von) t.o.position.lerpVectors(t.von, c2.getPointAt(0), 1 + t.s / 1.25); else c2.getPointAt(klemme(t.s / c2.L, 0, 1), t.o.position);
        if (t.art === 'rund') t.o.rotation.z -= t.v * dt / .36; else t.o.rotation.z = Math.atan2(ta.y, ta.x); if (!s.auto) schweif(t.o.position); return true;
      });
    }, leer() { s.teile.forEach(lege); s.teile = []; s.auto = false; s.nr = 0; s.k = 0; s.bis = .2; s.letzte = []; s.stellung = 1 } };
  return s;
})());

// ---------- 2 Wurfarm
ST.push((() => {
  const x = WO[1], X0 = x - 5.4, Y0 = .9, G = 14, W = 1.06, hoechst = 9.6; // Abwurf und Wagenrand liegen gleich hoch, deshalb wächst die Weite gleichmäßig mit der Haltezeit
  const tempo = w => { const v = Math.sqrt(w * G / Math.sin(2 * W)); return V(v * Math.cos(W), v * Math.sin(W)) }, dauer = w => 2 * tempo(w).y / G, weite = c => 2.2 + c * (hoechst - 2.2);
  teil(kasten(2.3, 1.1, 1.7, .12), M.tinte, X0 - .2, BODEN + .55, 0); const arm = new T.Group(); arm.position.set(X0 - 1, BODEN + 1.25, 0); B.add(arm); teil(kasten(2.1, .2, .5, .07), M.gelb, .75, 0, 0, arm); const schale = teil(new T.SphereGeometry(.48, 26, 12, 0, Math.PI * 2, Math.PI * .52, Math.PI * .48), new T.MeshStandardMaterial({ color: F.hell, roughness: .5, side: T.DoubleSide }), 1.6, .5, 0, arm); const la = teil(walze(.3, 1), M.stahl, 0, 0, 0, arm); la.rotation.x = Math.PI / 2;
  const feder = teil(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 50 }, (_, i) => V(Math.cos(i * .8) * .26, i / 49, Math.sin(i * .8) * .26))), 150, .055, 7), M.stahl, X0 + .1, BODEN + 1.05, 0); 
  for (const z of [-.5, .5]) teil(kasten(10.6, .14, .14, .04), M.hell, x + 1.6, BODEN + .1, z);
  const wagen = new T.Group(); B.add(wagen); const WH = Y0 - BODEN - .42; for (const a of [-1, 1]) { teil(kasten(.18, WH, 1.6, .06), M.hell, a * .96, WH / 2 + .42, 0, wagen).rotation.z = -a * .05; for (const z of [-.5, .5]) { const r = teil(walze(.26, .16), M.tinte, a * .62, .36, z, wagen); r.rotation.x = Math.PI / 2 } } teil(kasten(1.9, .2, 1.6, .06), M.tinte, 0, .55, 0, wagen); teil(kasten(1.9, WH * .62, .14, .05), M.hell, 0, WH * .31 + .5, .76, wagen); teil(kasten(1.9, WH, .14, .05), M.hell, 0, WH / 2 + .42, -.76, wagen);
  const fuell = [0, 1, 2, 3, 4].map(i => { const k = teil(kugel, M.gelb, [-.5, .2, .55, -.2, .3][i], [.98, .98, 1.02, 1.5, 1.52][i], [.1, .25, -.3, -.1, .1][i], wagen); k.visible = false; return k });
  const spur = Array.from({ length: 16 }, () => { const p = teil(new T.SphereGeometry(.075, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75 }), 0, -99); p.castShadow = false; return p });
  const PLATZ = [5, 8.3, 3.4, 6.5]; let ladung = null;
  const s = { x, mitte: [x - .3, 1.7], breit: 13.6, hoch: 10.4, lampen: lampen(x - .2, 6.2, 5), raeder: [rad(x - 4.6, 3.1, 1.3, 10), rad(x - 2.35, 3.75, .95, 8)], auto: false, hinweis: 'Halten spannt den Wurfarm, Loslassen wirft. Triff den Wagen.', hilfe: 'Länger halten wirft weiter', ph: 0, wx: 5, wv: 0, fliegen: [], kraft: 0, bis: 0, armW: 0, t: 0,
    lade() { ladung = Z.kette && !s.auto ? stern() : hole('rund') }, start() { if (ladung) lege(ladung); s.lade(); s.wx = 9.6; s.ph = 0 }, vormachen(t) { if (t < .9) return false; if (t < 1.25) { s.kraft = Math.min(.14, (t - .9) * .5); return true } if (ladung && !s.probe) { s.probe = true; s.wirf(3.3) } if (t > 1.6) { s.probe = false; finger.demo = null } return false }, druck() { }, los(d) { if (!s.auto && ladung && d > .03) s.wirf(weite(s.kraft)) },
    wirf(w) { const k = ladung || hole('rund'); ladung = null; k.probe = s.probe; finger.schlag = .12; k.o.position.set(X0, Y0, 0); k.fliegt = tempo(w); k.w = w; k.t = 0; k.fl = 0; s.fliegen.push(k); s.armW = .75; s.kraft = 0; s.bis = .45; ton(4, .18, .1); if (!s.auto) spur.forEach((p, i) => { const t = dauer(w) * (i + 1) / 17, v = tempo(w); p.position.set(X0 + v.x * t, Y0 + v.y * t - G / 2 * t * t, 0); p.visible = false; p.userData.t = t }) },
    wagenBei(voraus) { return 6 + s.weit * Math.sin(s.ph + voraus * s.om) }, om: 0, weit: 2.5,
    schritt(dt, aktiv) {
      const n = Z.kette ? 4 : Z.lampe, alt = s.wx, aus = s.auto || aktiv && Z.phase === 'zuviel'; s.om = aus ? 2.3 : (n < 4 ? .75 : 1.05) * (1 - Math.min(Z.pech, 3) * .2); s.weit = aus ? 2.5 : 1.7; s.ph += dt * s.om; const will = aus || n > 2 ? s.wagenBei(0) : PLATZ[n]; s.wx += (will - s.wx) * Math.min(1, dt * (aus ? 12 : 5)); s.fall = Math.max(0, (s.fall || 0) - dt * 3); wagen.scale.set(1 + Math.sin(s.fall * 9) * .07 * s.fall, 1 - Math.sin(s.fall * 9) * .13 * s.fall, 1); wagen.position.set(X0 + s.wx, BODEN, 0); s.wv = (s.wx - alt) / Math.max(dt, .001);
      if (!aktiv && !s.auto) return; s.bis -= dt; if (!ladung && s.bis < .2) s.lade();
      if (!s.auto) { if (hand.unten && ladung) { const v = s.kraft; s.kraft = Math.min(1, s.kraft + dt / 1.15); if (Math.floor(s.kraft * 9) > Math.floor(v * 9)) ton(Math.floor(s.kraft * 9), .06, .05) } }
      else if (s.bis <= 0) { let w = s.wx; for (let i = 0; i < 5; i++) w = s.wagenBei(dauer(w)); s.wirf(w); s.bis = .3 }
      s.armW = Math.max(0, s.armW - dt * 3.2); arm.rotation.z = .12 - s.kraft * .62 + s.armW * 1.1; const spitze = V(1.6, .5).applyAxisAngle(V(0, 0, 1), arm.rotation.z).add(arm.position); feder.scale.y = Math.max(.15, spitze.y - .75 - (BODEN + 1.05)) * .8; if (ladung) ladung.o.position.set(spitze.x, spitze.y + .02, 0);
      s.fliegen = s.fliegen.filter(k => {
        if (k.daneben) { if (fliege(k, dt)) return true; lege(k); return false }
        k.fl += dt; const v0 = tempo(k.w), p = k.o.position; p.set(X0 + v0.x * k.fl, Y0 + v0.y * k.fl - G / 2 * k.fl * k.fl, 0); k.o.rotation.z -= dt * 5; if (!s.auto) schweif(p); if (!s.auto) for (const q of spur) if (q.userData.t < k.fl) q.visible = true;
        if (k.fl >= dauer(k.w)) { const ab = p.x - wagen.position.x; if (!k.probe && Math.abs(ab) < (s.auto ? 1.3 : n ? .92 : 1.1)) { s.fall = 1; treffer(s, p.x, Y0, k.stern); if (s.auto && aktiv) ton(Math.floor(zufall(3, 9)), .14, .05); const f = fuell.find(f => !f.visible); if (f) f.visible = true; else if (!s.auto) fuell.slice(2).forEach(f => f.visible = false); spur.forEach(q => q.visible = false); lege(k); return false } k.daneben = true; k.t = 0; const rand = Math.abs(ab) < 1.35; k.fliegt.set(rand ? Math.sign(ab) * 3 : v0.x * .75, rand ? 4 : -v0.y, rand ? 2.5 : 1.2); if (k.probe) boing(); else if (aktiv) daneben() } return true;
      });
    }, leer() { s.fliegen.forEach(lege); s.fliegen = []; s.auto = false; s.kraft = 0; s.ph = 0; s.probe = false; fuell.forEach(f => f.visible = false); spur.forEach(q => q.visible = false); wagen.position.set(X0 + 9.6, BODEN, 0) } };
  return s;
})());

// ---------- 3 Bremse
ST.push((() => {
  const x = WO[2], c = gleis([[x - 10.5, 4.1], [x - 8, 3.5], [x - 5.6, 1.5], [x - 3.8, .55], [x - 2, .4], [x + 2, .4], [x + 12, .4]], [.1, .3, .46, .62, .78]), sBei = px => { let a = 0, b = 1; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; c.getPointAt(m).x < px ? a = m : b = m } return a * c.L }, ZIEL = sBei(x + 2.6), PUFFER = sBei(x + 5.4), START = sBei(x - 9);
  const ladeZone = teil(kasten(2.1, .3, 1.3, .08), stoff(F.gelb, .4, 0, { emissive: F.gelb, emissiveIntensity: .25 }), x + 2.6, -.32, 0), tor = new T.Group(); tor.position.set(x + 2.6, 0, 0); B.add(tor); for (const a of [-1.15, 1.15]) teil(kasten(.26, 5, .3, .07), M.hell, a, BODEN + 2.5, -1.1, tor); teil(kasten(2.9, .45, .5, .1), M.hell, 0, 3.15, -1.1, tor);
  const puffer = new T.Group(); puffer.position.set(x + 6.1, .1, 0); B.add(puffer); teil(kasten(.35, 1.5, 1.3, .1), M.rot, 0, .55, 0, puffer);
  // leicht mit einer Kugel, mittel mit Kisten, schwer mit einer Stahlrolle: schwer bremst spürbar langsamer
  const SORTE = [{ v: 1.5, b: 10 }, { v: 3.4, b: 10 }, { v: 1.5, b: 5.4 }]; const bau = i => { const g = new T.Group(); B.add(g); teil(kasten(1.7, .24, 1.05, .07), M.tinte, 0, .1, 0, g); g.raeder = [-.5, .5].flatMap(a => [-.3, .3].map(z => { const r = teil(walze(.2, .12, 20), M.stahl, a, -.1, z, g); r.rotation.x = Math.PI / 2; return r })); g.last = []; const l = (geo, m, a, b) => g.last.push(teil(geo, m, a, b, 0, g)); if (!i) l(kugel, M.gelb, 0, .58); else if (i === 1) { l(wuerfel, M.hell, -.38, .55); l(wuerfel, M.hell, .38, .55); l(wuerfel, M.hell, 0, 1.2) } else { const q = new T.LatheGeometry([[.3, -.4], [.3, .4], [.36, .46], [.76, .46], [.82, .4], [.82, -.4], [.76, -.46], [.36, -.46], [.3, -.4]].map(p => new T.Vector2(...p)), 48); q.rotateX(Math.PI / 2); l(q, M.stahl, 0, 1.06) } g.last.forEach(o => o.userData.da = o.position.clone()); g.visible = false; return g }; const lager = [[], [], []], nimm = i => { const g = lager[i].pop() || bau(i); g.visible = true; g.rotation.z = 0; g.last.forEach(o => { o.position.copy(o.userData.da); o.rotation.set(0, 0, 0); o.visible = true }); return g };
  const brems = lampen(x + 2.6, 3.95, 4); let glut = 0;
  const s = { x, mitte: [x - .8, 1.5], breit: 13.8, hoch: 9.9, lampen: brems, raeder: [rad(x - 2.2, 3.9, 1.35, 11), rad(x + .1, 3.05, .95, 8)], auto: false, hinweis: 'Halten bremst. Bring den Wagen unter dem Tor zum Stehen.', hilfe: 'Unter dem Tor anhalten', wagen: [], bis: 0, nr: 0,
    start() { s.bis = .4 }, vormachen() { const w = s.wagen[0]; if (!w || w.g.position.x < x - 4.4) return false; if (w.g.position.x < x - 2.6 && w.v > 2.4) { w.demo = true; return true } w.demo = false; finger.demo = null; return false }, druck() { const w = s.wagen[0]; if (w) w.demo = false }, los() { },
    schritt(dt, aktiv) {
      if (!aktiv && !s.auto) return; s.bis -= dt; const voll = s.auto || Z.phase === 'zuviel'; if (s.bis <= 0 && (voll || !s.wagen.length) && !(Z.phase === 'zuviel' && s.nr > 99)) { const i = voll ? s.nr++ % 3 : Z.kette ? 0 : Math.min(2, Z.lampe), g = nimm(i); if (!i) g.last[0].material = Z.kette && !s.auto ? M.stern : M.gelb; const schnell = !voll && (Z.kette || Z.lampe > 2) ? 3 - Math.min(Z.pech, 2) : 0; s.wagen.push({ g, i, s: voll ? START - 1 : START, v: SORTE[i].v + schnell, zu: 0, steht: 0 }); s.bis = voll ? 1.05 : 9; }
      glut = Math.max(0, glut - dt * 5);
      let vorn = null; s.wagen = s.wagen.filter(w => {
        if (w.kaputt) { w.kaputt += dt; for (const o of w.g.last) { const f = o.userData.f; f.y -= 16 * dt; o.position.addScaledVector(f, dt); o.rotation.z -= dt * 7; if (o.position.y < BODEN + .2) { o.position.y = BODEN + .2; f.y *= -.4; f.x *= .6 } } w.g.rotation.z = Math.max(0, .35 - w.kaputt) * .6; if (w.kaputt > 1) { weg(w); s.bis = .1; return false } return true }
        const ta = c.getTangentAt(klemme(w.s / c.L, 0, 1)), q = SORTE[w.i]; let a = -ta.y * 8 - w.v * .12, bremst = false, da = w.fort;
        if (!da) { if (voll && Z.phase !== 'zuviel' || s.auto) { const rest = ZIEL - w.s; bremst = w.v * w.v / 2 / q.b >= rest - .05 } else if (Z.phase === 'zuviel') bremst = hand.unten; else bremst = hand.unten || w.demo; if (bremst) { if (s.auto) finger.schlag = .05; a = -q.b; if (w.v > .6) glut = 1; if (Math.random() < dt * 24 && w.v > 1) spritz(w.g.position.x - .5, w.g.position.y - .2, 1) } else if (w.v < 1.1 && ta.y > -.05) a = 2.2 } else a = 9;
        w.v = Math.max(0, w.v + a * dt); w.s += w.v * dt; if (vorn && vorn.s - w.s < 2.15) { w.s = Math.min(w.s, vorn.s - 2.15); w.v = Math.min(w.v, vorn.v) } vorn = w; const ab = w.s - ZIEL;
        if (!da && w.v < .06 && Math.abs(ab) < .82) { w.steht += dt; if (w.steht > (s.auto ? .05 : .28)) { w.fort = true; w.v = .5; if (s.auto) { if (aktiv) { ton(3 + w.i * 2, .2, .07) } } else { zuck(...tor.children); treffer(s, x + 2.6, 1.6, Z.kette); s.bis = .7 } } } else w.steht = 0;
        if (!w.fort && w.s > PUFFER) { if (s.auto || Z.phase === 'zuviel') w.fort = true; if (Z.phase === 'hand' || Z.phase === 'zuviel') { w.kaputt = .001; w.v = 0; w.g.last.forEach(o => o.userData.f = V(zufall(2, 4.5), zufall(5, 9), zufall(.5, 4))); if (aktiv) daneben() } }
        if (w.s > c.L - .3) { weg(w); return false }
        const u = klemme(w.s / c.L, 0, 1); c.getPointAt(u, w.g.position); if (!s.auto) schweif(w.g.position); const t2 = c.getTangentAt(u); w.g.rotation.z = Math.atan2(t2.y, t2.x) - (bremst && w.v > .5 ? .05 : 0); for (const r of w.g.raeder) r.rotation.y -= w.v * dt / .2; if (w.i === 0) w.g.last[0].position.x = klemme((w.g.last[0].position.x) + ((bremst && w.v > .5 ? .3 : 0) - w.g.last[0].position.x) * dt * 6, -.4, .4); return true;
      });
      const offen = s.wagen.some(w => w.fort) || s.auto; puffer.position.y += ((offen ? -2.1 : .1) - puffer.position.y) * Math.min(1, dt * 11); ladeZone.material.emissiveIntensity = .25 + glut * .8;
    }, leer() { s.wagen.forEach(weg); s.wagen = []; s.auto = false; s.nr = 0 } };
  function weg(w) { w.g.visible = false; lager[w.i].push(w.g) }
  return s;
})());

// ---------- Die Halle: links außen geht es zur Schule, rechts außen zum Werk. Frei für spätere Portale: die Wand zwischen den Stellen (x um 10 und um 28) und neben den Toren (x um -11 und um 47).
const TORE = [-18, 54];
function halle(x, farbe, wort, dunkel) {
  const g = new T.Group(); g.position.set(x, BODEN, -2.6); B.add(g); const m = stoff(farbe, .35); for (const a of [-2.2, 2.2]) teil(kasten(.8, 6.4, 1.2, .14), m, a, 3.2, 0, g); teil(kasten(5.9, 1.7, 1.5, .16), m, 0, 7, 0, g); const licht = new T.Mesh(new T.PlaneGeometry(3.7, 6.2), new T.MeshBasicMaterial({ color: 0xfff3d2 })); licht.position.set(0, 3.1, -.35); g.add(licht);
  const c = document.createElement('canvas'); c.width = 768; c.height = 192; const t = new T.CanvasTexture(c), schrift = () => { const q = c.getContext('2d'); q.clearRect(0, 0, 768, 192); q.fillStyle = dunkel ? '#14202c' : '#fff'; q.font = '700 150px "Barlow Semi Condensed", "Arial Narrow", sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(wort, 384, 104); t.needsUpdate = true }; t.colorSpace = T.SRGBColorSpace; schrift(); document.fonts?.load('700 150px "Barlow Semi Condensed"').then(schrift, () => { });
  const s = new T.Mesh(new T.PlaneGeometry(5.2, 1.3), new T.MeshBasicMaterial({ map: t, transparent: true })); s.position.set(0, 7, .78); g.add(s);
}
halle(TORE[0], F.gelb, 'Schule', true); halle(TORE[1], 0x0d57ad, 'Werk', false);

// ---------- Kamera: zeigt die aktuelle Stelle ganz, am Ende fährt sie an der laufenden Station entlang
const kam = { x: ST[0].mitte[0] - 1, y: ST[0].mitte[1], b: ST[0].breit, h: ST[0].hoch }; let fahrt = 0;
function kamera(dt) {
  let z; if (Z.fertig) { fahrt += dt * (RUHIG ? .04 : .16); const m = (1 - Math.cos(fahrt + Math.PI)) / 2; z = { x: T.MathUtils.lerp(TORE[0] + 5, TORE[1] - 5, m), y: 1.9, b: 16, h: 13 } } else { const s = ST[Z.stelle]; z = { x: s.mitte[0] + (K.aspect < 1 ? .8 : 0), y: s.mitte[1], b: s.breit + (K.aspect < 1 ? 1.2 : 0), h: s.hoch } }
  const g = Math.min(1, dt * (Z.fertig ? 1.4 : 2.6)); for (const k in z) kam[k] += (z[k] - kam[k]) * g; const a = K.aspect, tan = Math.tan(K.fov * Math.PI / 360), kopf = Math.min(.3, 62 / bild.clientHeight), voll = kam.h / (1 - kopf), d = Math.max(voll / 2 / tan, kam.b / 2 / tan / a) * (1 - (RUHIG ? 0 : stoss)), rauf = a < 1 ? .9 : kopf * d * tan; wackel = Math.max(0, wackel - dt * .7); stoss *= Math.exp(-dt * 6);
  const wx = Math.sin(performance.now() / 23) * wackel, wy = Math.cos(performance.now() / 19) * wackel; K.position.set(kam.x - d * .17 + wx, kam.y + rauf + d * .125 + wy, d); K.lookAt(kam.x + wx, kam.y + rauf + wy, 0); sonne.position.set(kam.x - 7, 15, 13); sonne.target.position.set(kam.x + .5, 0, 0);
}
const hm = new T.Matrix4(), hq = new T.Quaternion(), he = new T.Euler(), h1 = V(1, 1, 1);
function schritt(dt) {
  if (lupe > 0) { lupe -= dt; if (!RUHIG) dt *= .35 } Z.seit += dt; zeigeFinger(dt); if (Z.phase === 'zuviel' && Z.seit >= .9) $('auto').hidden = false; if (Z.phase === 'auto' && Z.seit > 2.6 || Z.phase === 'durch' && Z.seit > .45) weiter();
  for (const [o, q] of federn) { const n = q - dt * 2.6, g = n > 0 ? 1 + Math.sin(n * 10) * .13 * n : 1; o.scale.setScalar(g); n > 0 ? federn.set(o, n) : federn.delete(o) }
  ST.forEach((s, i) => { if (i <= Z.stelle || s.auto) s.schritt(dt, i === Z.stelle); for (const [j, r] of s.raeder.entries()) { r.userData.v = (r.userData.v || 0) + ((s.auto ? 1.7 : 0) - (r.userData.v || 0)) * dt * 2; r.rotation.z += (j ? -1 : 1) * r.userData.v * r.userData.tempo * dt } });
  fd.forEach((f, i) => { if (f.t > 0) { f.t -= dt; f.v.y -= 14 * dt; f.p.addScaledVector(f.v, dt); f.r.x += dt * 9 } else f.p.y = -99; he.set(f.r.x, f.r.y, 0); funke.setMatrixAt(i, hm.compose(f.p, hq.setFromEuler(he), h1)) }); funke.instanceMatrix.needsUpdate = true; kamera(dt);
}
function ende() {
  let best = 0; try { best = +localStorage.getItem('hoennelab-serie') || 0; if (Z.lang > best) localStorage.setItem('hoennelab-serie', Z.lang) } catch (e) { }
  $('bilanz').textContent = `Längste Serie: ${Z.lang}` + (best ? Z.lang > best ? ', neuer Rekord' : `, Rekord: ${best}` : ''); setTimeout(() => { if (Z.fertig) { $('ende').hidden = false; groesse() } }, 2600);
}
function neu() { ST.forEach(s => { s.leer(); s.lampen.forEach(l => { l.material.emissiveIntensity = 0; l.material.color.set(0x40566b) }) }); Object.assign(Z, { stelle: 0, lampe: 0, fehler: 0, fertig: false, serie: 0, lang: 0, kette: false }); finger.kann.fill(false); fahrt = 0; $('ende').hidden = true; groesse(); $('auto').hidden = true; beginn() }

// ---------- Eingabe: überall tippen oder Leertaste
function druck() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)() } catch (e) { } } AC && AC.state === 'suspended' && AC.resume(); if (Z.fertig || hand.unten) return; Z.los = true; if (finger.demo !== null && Z.phase === 'hand') { finger.demo = null; ST[Z.stelle].probe = false; if (Z.stelle === 1) ST[1].kraft = 0 } hand.unten = true; hand.seit = performance.now(); if (Z.phase === 'zuviel' && Z.seit >= .9 && Z.stelle) return; ST[Z.stelle].druck() }
function losl() { if (!hand.unten) return; hand.unten = false; if (!Z.fertig) ST[Z.stelle].los((performance.now() - hand.seit) / 1000) }
bild.addEventListener('pointerdown', e => { e.preventDefault(); bild.focus({ preventScroll: true }); try { bild.setPointerCapture(e.pointerId) } catch (x) { } druck() }); for (const n of ['pointerup', 'pointercancel']) bild.addEventListener(n, losl); bild.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('blur', losl);
addEventListener('keydown', e => { if (e.code !== 'Space' || e.repeat || e.target.closest?.('a,button,input,dialog')) return; e.preventDefault(); if (!$('auto').hidden) automatik(); else druck() }); addEventListener('keyup', e => { if (e.code === 'Space') losl() });
$('auto').onclick = () => { automatik(); bild.focus({ preventScroll: true }) }; $('nochmal').onclick = () => { neu(); bild.focus({ preventScroll: true }) }; $('ton').onclick = () => { laut = !laut; $('ton').setAttribute('aria-pressed', laut) };
$('bCode').onclick = () => { $('dlg').showModal(); $('code').focus() }; $('dZu').onclick = () => $('dlg').close(); $('form').onsubmit = e => { e.preventDefault(); const r = SPIELCODE.lies($('code').value); if (r.fehler) { $('fehl').hidden = false; $('fehl').textContent = r.fehler } else location.href = '../?code=' + r.code };

function groesse() { const b = innerWidth, h = innerHeight - ($('ende').hidden ? 0 : $('ende').offsetHeight - 2); bild.style.height = h + 'px'; R.setSize(b, h, false); K.aspect = b / h; K.updateProjectionMatrix() } addEventListener('resize', groesse); new ResizeObserver(groesse).observe($('ende')); groesse();
let vor = 0, lahm = 0; function bildlauf(t) { requestAnimationFrame(bildlauf); if (document.hidden || $('dlg').open || STATION.halt) { vor = 0; return } const roh = vor ? (t - vor) / 1000 : .016; vor = t; let dt = Math.min(roh, .1); while (dt > 0) { schritt(Math.min(dt, .02)); dt -= .02 } R.render(B, K);
  lahm = roh > .03 ? lahm + 1 : Math.max(0, lahm - .5); if (lahm > 45) { lahm = 0; if (schaerfe > 1) { schaerfe = 1; R.setPixelRatio(1); groesse() } else if (sonne.shadow.mapSize.x > 1024) { sonne.shadow.mapSize.set(1024, 1024); sonne.shadow.map?.dispose(); sonne.shadow.map = null } else if (schaerfe > .7) { schaerfe = .7; R.setPixelRatio(.7); groesse() } } }
window.STATION = { Z, ST, hand, finger, schritt, druck, losl, automatik, neu, male: () => R.render(B, K), halt: false };
neu(); ST.slice(1).forEach(s => s.schritt(.001, false)); requestAnimationFrame(bildlauf);
