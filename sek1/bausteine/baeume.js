// ================= Bäume: gemeinsamer Baustein für Schichtwechsel (Schulgelände) und Factory Sim, Fassung 1.2 =================
// Laubbäume und Fichte als echte Geometrie: Stamm mit Wurzelansatz und Rinde, Äste, unregelmäßige Krone aus Laubballen, darauf einzelne Blätter.
// Kein durchscheinendes Blattbild (alphaTest): Darum zeichnen Tuschelinien nur den Umriss, nichts flimmert, und Kantenglättung wirkt auch auf Blätter.
// Läuft mit three r128 und r187. Keine Abhängigkeiten, THREE wird übergeben. Farben, Farbraum und Arten sind einstellbar.
//   const B = BAUMSATZ(THREE, { farbraum: 'srgb' });            // Factory Sim: ColorManagement an. Ohne Angabe: Farben unverändert (r128 ohne sRGB)
//   const { geo, mat, hoehe, radius, dreiecke } = B.baum('linde', 'nah', 1);   // 'nah' ≤ 3000, 'mittel' ≤ 1000, 'fern' ≤ 150, 'weit' ≤ 24 (nur Umriss, ohne Stamm), Fuß bei y = 0
//   new THREE.InstancedMesh(geo, mat, n)                      // instanceColor tönt nur das Laub, nicht die Rinde (Weiß = Farbe der Art)
//   Optionen laubNormale / holzNormale: Länge der Normalen (1 = üblich); daran kann ein Linien-Durchgang Laub und Rinde erkennen und ruhig zeichnen, siehe LIESMICH
//   Optionen hell / hellHolz: Helligkeit von Laub und Rinde passend zum Licht des Spiels (1 = unverändert)
//                                                             // Falle in r128: Netze derselben Art entweder alle mit instanceColor oder alle ohne, sonst stürzt three ab
//   B.wind(sekunden)                                          // jedes Bild rufen; ohne Aufruf stehen die Bäume still. Option wind: 0 schaltet ab
//   B.sicht(abstand)                                         // Laufkamera: Abstand zur Figur in m. Laub und Äste dicht vor der Kamera und auf der Sichtlinie zur Figur wird gerastert ausgeblendet. 0 = aus (Standard)
//   B.linien(normalMaterial)                                  // eigener Linien-Durchgang mit overrideMaterial: bewegt dort das Laub gleich mit
// Dieselbe Saat gibt immer denselben Baum, in allen Stufen mit gleichem Aufbau.
const BAUMSATZ = (THREE, opt) => {
  const o = Object.assign({ farbraum: 'roh', wind: 1, hell: 1, hellHolz: 1, laubNormale: 1, holzNormale: 1, farben: {}, dichte: 1 }, opt), PI = Math.PI;
  const V = (x, y, z) => new THREE.Vector3(x, y, z), klemm = (v, a, b) => Math.max(a, Math.min(b, v));
  const zufall = s => { let a = (s * 2654435761) >>> 0 || 7; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } };
  // Farben kommen als Bildschirmfarben herein (0x5f8a4c). Im Farbraum 'srgb' rechnet three linear, dann hier umwandeln.
  const lin = v => o.farbraum === 'srgb' ? (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) : v;
  const rgb = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];

  /* ---------- Arten ----------
     h Höhe, r Kronenradius, u Unterkante der Krone, form(t) Umriss der Krone (t = 0 unten … 1 oben, Ergebnis 0 … 1), n Ballen, b Ballengröße, st Stammradius,
     blatt [Länge, Breite], hang wie stark die Blätter hängen, laub drei Farbtöne, rinde Farbe, astw Steigung der Äste */
  const ARTEN = {
    linde: { h: 9.4, r: 3.0, u: 2.9, form: t => Math.sin(PI * Math.pow(t * 0.94 + 0.05, 0.72)) ** 0.62, n: 27, b: 1.02, st: 0.25, blatt: [0.36, 0.30], hang: 0.45, laub: [0x6c9a4a, 0x5f8d43, 0x7aa752], rinde: 0x8a7a66, art: 'rissig', aeste: 6, astw: 1.0 },
    ahorn: { h: 7.4, r: 2.5, u: 2.3, form: t => Math.sin(PI * (t * 0.9 + 0.07)) ** 0.55, n: 22, b: 0.90, st: 0.18, blatt: [0.36, 0.36], stern: 1, hang: 0.30, laub: [0x78a64a, 0x6b9844, 0x86b052], rinde: 0x98866e, art: 'glatt', aeste: 5, astw: 1.15 },
    eiche: { h: 10.6, r: 4.5, u: 3.2, form: t => Math.sin(PI * Math.pow(t * 0.88 + 0.10, 0.80)) ** 0.5, n: 30, b: 1.32, st: 0.44, blatt: [0.42, 0.25], hang: 0.15, laub: [0x5b8541, 0x507a3b, 0x6b9348], rinde: 0x7d6a55, art: 'tief', aeste: 8, astw: 0.62, knorrig: 1 },
    buche: { h: 11.6, r: 3.6, u: 3.3, form: t => Math.sin(PI * Math.pow(t * 0.92 + 0.07, 0.86)) ** 0.6, n: 30, b: 1.10, st: 0.30, blatt: [0.36, 0.22], hang: 0.25, laub: [0x5e8f45, 0x6b9c4e, 0x528240], rinde: 0x9c9a92, art: 'glatt', aeste: 7, astw: 1.3 },
    birke: { h: 9.8, r: 2.0, u: 3.1, form: t => Math.sin(PI * Math.pow(t * 0.93 + 0.06, 0.66)) ** 0.75, n: 26, b: 0.70, st: 0.15, blatt: [0.28, 0.15], hang: 1.0, locker: 1, laub: [0x93b95c, 0x86ad52, 0xa5c76c], rinde: 0xe9e6dd, art: 'birke', aeste: 7, astw: 1.5 },
    fichte: { h: 13.5, r: 2.7, u: 1.3, nadel: 1, lagen: 15, st: 0.24, laub: [0x3f7048, 0x356340, 0x4b7f52], rinde: 0x7c6350, art: 'schuppig' },
    busch: { h: 1.25, r: 0.95, u: 0.0, form: t => Math.sqrt(klemm(1 - t * t * 0.9, 0, 1)), n: 11, b: 0.46, st: 0, blatt: [0.20, 0.12], hang: 0.1, laub: [0x5f9148, 0x4f7d3c, 0x70a055], rinde: 0x7d6a55, art: 'glatt', aeste: 0, astw: 1 }
  };
  for (const k in o.farben) if (ARTEN[k]) Object.assign(ARTEN[k], o.farben[k]);   // z. B. { linde: { laub: [..], rinde: 0x.. } }

  // ---------- Sammler für ein einziges Netz: Ort, Lichtrichtung, Farbe, Bildplatz, Laubanteil (0 = Holz, sonst Windstärke) ----------
  const sammler = () => { const P = [], N = [], C = [], U = [], L = [];
    return { P, ecke(p, n, c, u, l) { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); C.push(...[0, 1, 2].map(i => lin(klemm(c[i] * (l > 0 ? o.hell : o.hellHolz), 0, 1)))); U.push(u[0], u[1]); L.push(l) },
      fertig() { const g = new THREE.BufferGeometry(), f = (n, A, z) => g.setAttribute(n, new THREE.Float32BufferAttribute(A, z)); f('position', P, 3); f('normal', N, 3); f('color', C, 3); f('uv', U, 2); f('laub', L, 1); g.computeBoundingSphere(); g.computeBoundingBox(); return g } } };
  const WEISS = [0.985, 0.985];                                     // Platz im Rindenbild ohne Zeichnung, dort liegt das Laub
  const nl = (x, y, z, k) => { const l = Math.hypot(x, y, z) || 1; k = k || 1; return [x / l * k, y / l * k, z / l * k] };
  const mal = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

  // ---------- Holz: Rohr entlang einer Linie; R(i, w) Radius je Ring und Winkel ----------
  function rohr(S, A, R, n, farbe, v0, v1, ab) {   // ab: ab dieser Höhe gehört das Holz zur Krone (laub < 0) und blendet mit ihr aus
    const Q = A.map((p, i) => { const a = A[Math.max(0, i - 1)], b = A[Math.min(A.length - 1, i + 1)], d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), x = Math.abs(d.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0); x.sub(d.clone().multiplyScalar(x.dot(d))).normalize(); return { p, x, z: x.clone().cross(d) } });
    const E = (i, j) => { const q = Q[i], w = j / n * 2 * PI, r = R(i, w), c = Math.cos(w), s = Math.sin(w), nx = q.x.x * c + q.z.x * s, ny = q.x.y * c + q.z.y * s, nz = q.x.z * c + q.z.z * s; return { p: [q.p[0] + nx * r, q.p[1] + ny * r, q.p[2] + nz * r], n: nl(nx, ny, nz, o.holzNormale), u: [j / n * 0.436 + 0.005, v0 + (v1 - v0) * i / (A.length - 1)], c: farbe(q.p[1]) } };
    for (let i = 0; i + 1 < A.length; i++) for (let j = 0; j < n; j++) { const a = E(i, j), b = E(i, j + 1), c = E(i + 1, j + 1), d = E(i + 1, j); for (const e of [a, d, c, a, c, b]) S.ecke(e.p, e.n, e.c, e.u, ab == null ? 0 : -klemm((e.p[1] - ab) / 0.6, 0, 1)) } }
  function stamm(S, A, z, stufe, oben) { const n = stufe === 'nah' ? 12 : stufe === 'mittel' ? 7 : 4, nah = stufe === 'nah', r0 = A.st, W = z() * 6, kr = (z() - 0.5) * (A.knorrig ? 0.7 : 0.3) * A.st * 2.4, kz = (z() - 0.5) * (A.knorrig ? 0.7 : 0.3) * A.st * 2.4, F = rgb(A.rinde), w5 = 4 + (z() * 2 | 0);
    const achse = y => { const t = y / oben, k = Math.sin(t * PI * 1.15) * 1.6; return [kr * k, y, kz * k] };
    const H = nah ? [-0.25, 0.0, 0.10, 0.26, 0.55, 1.1, 2.0, A.u + 0.3, (A.u + oben) / 2, oben] : stufe === 'mittel' ? [-0.2, 0.12, 0.55, A.u + 0.3, oben] : [-0.2, A.u + 0.6];
    const L = H.filter((y, i) => !i || y > H[i - 1]).map(achse), dick = y => r0 * (y < 0 ? 1 : 1 - 0.34 * klemm(y / A.u, 0, 1) - 0.52 * klemm((y - A.u) / Math.max(0.1, oben - A.u), 0, 1));
    // Wurzelanläufe: unten breiter, in vier bis fünf Rippen; nach oben schnell rund
    rohr(S, L, (i, w) => { const y = L[i][1], f = Math.exp(-Math.max(0, y) / (r0 * 1.15)); return dick(y) * (1 + f * (0.42 + 0.40 * Math.cos(w * w5 + W)) + (nah ? 0.045 * Math.sin(w * 3 + y * 2.1 + W) : 0)) + (y < 0 ? r0 * 0.18 : 0) }, n,
      y => mal(F, (y < 0.5 ? 0.86 + 0.14 * klemm(y / 0.5, 0, 1) : 1) * (1 - 0.26 * klemm((y - A.u + 0.6) / 1.4, 0, 1)) * 1.04), 0, 1, A.u - 0.2);
    return { achse, dick } }

  // ---------- Laubkrone ----------
  function ballen(A, z) { const B = [], h = A.h - A.u, W = z() * 6;
    B.push({ x: 0, y: A.u + h * 0.52, z: 0, r: A.r * (A.locker ? 0.50 : 0.60), s: h * (A.locker ? 0.36 : 0.33), f: 0, innen: 1 });
    for (let i = 0; i < A.n; i++) { const t = (i + 0.4) / (A.n - 0.2), r = A.b * (1.10 - 0.30 * t) * (0.76 + 0.50 * z()), a = W + i * 2.39996 + (z() - 0.5) * 0.7, R = Math.max(0, A.form(t) * A.r * (0.92 + 0.14 * z()) - r), y = A.u + r * 0.72 + t * (h - r * 1.44) + (z() - 0.5) * 0.2 * A.b;
      B.push({ x: Math.cos(a) * R, y, z: Math.sin(a) * R, r, s: r * (A.locker ? 1.0 : 0.66), f: (z() * 3) | 0, k: 0.94 + 0.12 * z(), a, R }) }
    return B }
  const KUGEL = {}, kugel = d => KUGEL[d] = KUGEL[d] || (() => { const g = new THREE.IcosahedronGeometry(1, d), q = (g.index ? g.toNonIndexed() : g).attributes.position, L = []; for (let i = 0; i < q.count; i++) L.push(nl(q.getX(i), q.getY(i), q.getZ(i))); return L })();
  function krone(S, A, z, stufe, B, ziel) { const cy = A.u + (A.h - A.u) * 0.42, hu = A.u, hh = A.h - A.u, F = A.laub.map(rgb), nah = stufe === 'nah', fern = stufe === 'fern' || stufe === 'weit', q = o.laubNormale;
    const inB = (x, y, w, e, m) => B.some((b, j) => j !== e && ((x - b.x) / b.r) ** 2 + ((y - b.y) / b.s) ** 2 + ((w - b.z) / b.r) ** 2 < m);
    // Licht rund um die ganze Krone (nie ganz von unten, denn Laub lässt Licht durch), ein Teil je Ballen: so wirken die Ballen, ohne dass jedes Blatt einzeln blitzt
    const licht = (x, y, w, b) => { const g = nl(x / A.r, (y - cy) / hh * 1.7 + 0.15, w / A.r), e = nl((x - b.x) / b.r, (y - b.y) / b.s, (w - b.z) / b.r); return nl(g[0] * 0.5 + e[0] * 0.5, Math.max(0.04, g[1] * 0.5 + e[1] * 0.5 + 0.26), g[2] * 0.5 + e[2] * 0.5, q) };
    // unten und zwischen den Ballen dunkler, oben hell
    const ton = (x, y, w, b) => { const t = klemm((y - hu) / hh, 0, 1), e = klemm((y - b.y) / b.s * 0.5 + 0.5, 0, 1), a = klemm(Math.hypot(x, w) / A.r, 0, 1); return 0.76 + 0.11 * t + 0.15 * e + 0.08 * a };
    const wi = y => 0.25 + 0.75 * klemm((y - hu) / hh, 0, 1);
    const L = B, K = kugel(0), zu = zufall(B.length * 13 + 1);
    // Laubbild je Dreieck an zufälliger Stelle, in echter Blattgröße
    const laubU = (E, m) => { const a = V(E[1][0] - E[0][0], E[1][1] - E[0][1], E[1][2] - E[0][2]), b = V(E[2][0] - E[0][0], E[2][1] - E[0][1], E[2][2] - E[0][2]), la = a.length(), x = b.dot(a) / la, y = Math.sqrt(Math.max(0, b.lengthSq() - x * x)), k = Math.min(1 / m, 0.90 / Math.max(la, x, y, 0.01)), mx = Math.max(la, x) * k, x0 = Math.min(0, x) * k, u = 0.03 - x0 + zu() * (0.92 - mx + x0), v = 0.03 + zu() * (0.92 - y * k), f = (p, q) => [0.5 + 0.48 * klemm(u + p * k, 0, 1), 0.96 * klemm(v + q * k, 0, 1)]; return [f(0, 0), f(la, 0), f(x, y)] };
    const M_ = A.blatt[0] * 9 * (nah ? 1 : 1.5);
    if (fern) { const weit = stufe === 'weit', K1 = kugel(weit ? 0 : 1), ph = z() * 9, b = { x: 0, y: cy, z: 0, r: A.r, s: hh * 0.5 }; for (let i = 0; i < K1.length; i += 3) { const E = [0, 1, 2].map(j => { const d = K1[i + j], h = Math.hypot(d[0], d[2]), t = klemm(d[1] * 0.5 + 0.5, 0, 1), w = Math.atan2(d[2], d[0]), n = 1 + 0.17 * Math.sin(w * 3 + ph + t * 7) + 0.13 * Math.sin(w * 5 - ph + t * 11), R = A.form(t) * A.r * (weit ? 1.0 : 0.93) * Math.min(1, h * 1.9) * n; return h < 0.01 ? [0, A.u + hh * t, 0] : [d[0] / h * R, A.u + hh * (t + 0.04 * Math.sin(w * 4 + ph)), d[2] / h * R] }), U3 = weit ? [WEISS, WEISS, WEISS] : laubU(E, M_), c0 = F[(i / 3 | 0) % 7 < 4 ? 0 : 2], fl = (weit ? 0.86 : 1.16) * (0.92 + 0.18 * z()); E.forEach((e, j) => { const b1 = 1 + 0.12 * Math.sin(e[0] * 2.2 + ph) * Math.sin(e[1] * 1.9) ; S.ecke(e, licht(e[0], e[1], e[2], b), mal(c0, ton(e[0], e[1], e[2], b) * b1 * fl), U3[j], wi(e[1])) }) }
      // zwei Laubballen seitlich, damit der Umriss nicht rund wirkt
      if (!weit) for (const g of [B[2 + (B.length * 0.3 | 0)], B[2 + (B.length * 0.55 | 0)]]) for (let i = 0; i < K.length; i += 3) { const E = [0, 1, 2].map(j => [g.x * 1.06 + K[i + j][0] * g.r * 1.05, g.y + K[i + j][1] * g.s * 1.1, g.z * 1.06 + K[i + j][2] * g.r * 1.05]), U3 = laubU(E, M_); E.forEach((e, j) => S.ecke(e, licht(e[0], e[1], e[2], g), mal(F[g.f], ton(e[0], e[1], e[2], g) * 1.12), U3[j], wi(e[1]))) }
      return }
    L.forEach((b, bi) => { const f = A.locker ? (nah ? 0.80 : 0.96) : 0.97, c0 = F[b.f], kk = nah ? 0.98 : 1.02, ph = b.x * 3 + b.z * 5;
      for (let i = 0; i < K.length; i += 3) { const E = [0, 1, 2].map(j => { const d = K[i + j], w = 1 + 0.20 * Math.sin(d[0] * 4.1 + ph) * Math.sin(d[1] * 3.7 + ph * 1.3) + 0.14 * Math.sin(d[2] * 5.3 - ph); return [b.x + d[0] * b.r * f * w, b.y + d[1] * b.s * f * w, b.z + d[2] * b.r * f * w] });
        if (E.every(e => L.some((g, j) => j !== bi && ((e[0] - g.x) / g.r) ** 2 + ((e[1] - g.y) / g.s) ** 2 + ((e[2] - g.z) / g.r) ** 2 < f * f * 0.86))) continue;   // steckt im Nachbarn
        const U3 = laubU(E, M_); E.forEach((e, j) => S.ecke(e, licht(e[0], e[1], e[2], b), mal(c0, ton(e[0], e[1], e[2], b) * kk * (b.k || 0.9)), U3[j], wi(e[1]))) } });
    // Blätter: gleichmäßig über alle Ballen, nichts was im Nachbarballen steckt
    const da3 = 2, frei = ziel - S.P.length / 9, soll = Math.max(0, Math.floor(frei / da3)), gr = nah ? 1 : 1.75, la = A.blatt[0] * gr * (o.dichte > 1 ? 1 / Math.sqrt(o.dichte) : 1), br = A.blatt[1] * gr * (o.dichte > 1 ? 1 / Math.sqrt(o.dichte) : 1), P = [], G = B.slice(1).reduce((s, b) => s + b.r * b.r, 0);
    B.slice(1).forEach((b, i0) => { const n = Math.ceil(soll * 2.8 * b.r * b.r / G); for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + z()) / n, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996 + b.a, d = [Math.cos(a) * r, y, Math.sin(a) * r], t = 0.92 + 0.30 * z() * z(), p = [b.x + d[0] * b.r * t, b.y + d[1] * b.s * t, b.z + d[2] * b.r * t]; if (!inB(p[0], p[1], p[2], i0 + 1, 0.86)) P.push([p, d, b, z()]) } });
    P.sort((a, b) => a[3] - b[3]);
    for (const [p, d, b] of P.slice(0, soll)) { // Blattachse: nach außen, je nach Art hängend; Fläche halb nach oben
      const j = () => (z() - 0.5), ax = V(d[0] + j() * 1.5, d[1] * 0.5 - A.hang + j() * 0.9, d[2] + j() * 1.5).normalize(), no = V(d[0] * 0.7 + j() * 0.9, Math.abs(d[1]) + 0.35 + j() * 0.5, d[2] * 0.7 + j() * 0.9), qu = no.cross(ax).normalize(), l = la * (0.75 + 0.5 * z()), w = br * (0.75 + 0.5 * z()) / 2;
      const c = mal(F[(b.f + (z() < 0.3 ? 1 : 0)) % 3], ton(p[0], p[1], p[2], b) * b.k * (0.96 + 0.24 * z())), L1 = licht(p[0], p[1], p[2], b), hoch = V(0, 0, 0).crossVectors(ax, qu), E = (s, t, k) => [p[0] + ax.x * s + qu.x * t + hoch.x * k, p[1] + ax.y * s + qu.y * t + hoch.y * k, p[2] + ax.z * s + qu.z * t + hoch.z * k], m = wi(p[1]);
      const T = A.stern ? [E(-l * 0.30, -w * 0.95, 0), E(l * 0.60, 0, 0), E(-l * 0.30, w * 0.95, 0), E(l * 0.28, -w, 0.004), E(l * 0.28, w, 0.004), E(-l * 0.45, 0, 0.004)] : [E(-l * 0.4, 0, 0), E(l * 0.05, -w, w * 0.35), E(l * 0.6, 0, 0), E(-l * 0.4, 0, 0), E(l * 0.6, 0, 0), E(l * 0.05, w, w * 0.35)];
      for (const e of T) S.ecke(e, L1, c, WEISS, m) } }
  function aeste(S, A, z, B, T, oben, stufe) { const n = stufe === 'nah' ? A.aeste : stufe === 'mittel' ? Math.min(4, A.aeste) : 0, F = rgb(A.rinde), Z = B.slice(1).filter(b => b.y < A.u + (A.h - A.u) * 0.72);
    for (let i = 0; i < n && Z.length; i++) { const b = Z[(i * 2 + (i * 2 >= Z.length ? 1 : 0)) % Z.length], y0 = klemm(b.y - b.R * A.astw * 0.8, A.u * 0.78, oben * 0.9), a = T.achse(y0), r = T.dick(y0) * 0.55, e = [b.x * 0.86, b.y, b.z * 0.86], m = [(a[0] + e[0]) * 0.5 + (z() - 0.5) * 0.3 * (A.knorrig ? 2 : 1), a[1] + (e[1] - a[1]) * (0.42 + 0.2 * z()), (a[2] + e[2]) * 0.5 + (z() - 0.5) * 0.3 * (A.knorrig ? 2 : 1)];
      rohr(S, [a, m, e], k => r * [1, 0.68, 0.28][k], stufe === 'nah' ? 6 : 4, () => mal(F, 0.80), 0.2, 0.7, -9) } }

  // ---------- Fichte: Astquirle, jeder Ast ein hängender Wedel mit gefranstem Rand ----------
  function fichte(S, A, z, stufe) { const F = A.laub.map(rgb), q = o.laubNormale, hh = A.h - A.u, nah = stufe === 'nah', fern = stufe === 'fern'; if (stufe === 'weit') { for (let i = 0; i < 3; i++) { const y = A.u + hh * [0, 0.28, 0.58][i], H = hh * [0.52, 0.46, 0.42][i], R = A.r * [0.95, 0.70, 0.42][i]; for (let k = 0; k < 6; k++) { const a = k / 3 * PI + i, b = (k + 1) / 3 * PI + i; for (const [w, r, u, d] of [[a, 0, y + H, 0.75], [b, R, y, 1.0], [a, R, y, 1.0]]) S.ecke([Math.cos(w) * r, u, Math.sin(w) * r], nl(Math.cos(w), 0.6, Math.sin(w), q), mal(F[0], d), WEISS, 0.3) } } return }
    const n = fern ? 8 : nah ? A.lagen : 10, W = z() * 6;
    for (let i = 0; i < n; i++) { const t = i / n, y = A.u + 0.75 + t * (hh - 1.1), R = A.r * Math.pow(1 - t, 0.82) * (0.93 + 0.12 * z()) + 0.16, m = fern ? 8 : Math.max(5, Math.round((nah ? 11 : 9) * (0.55 + 0.45 * (1 - t)))), H = hh / n * (fern ? 1.45 : 1.55) + 0.2, dr = W + i * 1.7;
      for (let k = 0; k < m; k++) { const a = dr + k / m * 2 * PI + (z() - 0.5) * 0.12, w = PI / m * (fern ? 1.04 : 1.16), l = R * (0.88 + 0.22 * z()), fall = fern ? 0.30 : 0.36 + 0.12 * z(), c = F[(i + k) % 3], P = (s, wq, yy) => [Math.cos(a + wq) * s, y + yy, Math.sin(a + wq) * s], N = u => nl(Math.cos(a), u, Math.sin(a), q), wi = 0.2 + 0.7 * t, T = (e, u, k1) => S.ecke(e, N(u), mal(c, k1 * (0.88 + 0.16 * t)), WEISS, wi);
        const sp = [0, y + H, 0], L = P(l * 0.62, -w, -fall * l * 0.42), M = P(l * 0.66, 0, -fall * l * 0.30), Rr = P(l * 0.62, w, -fall * l * 0.42), E = P(l, 0, -fall * l), LE = P(l * 0.93, -w * 0.62, -fall * l * 1.04), RE = P(l * 0.93, w * 0.62, -fall * l * 1.04);
        if (fern) { T(sp, 1.0, 0.66); T(E, 0.7, 1.16); T(L, 0.6, 0.86); T(sp, 1.0, 0.66); T(Rr, 0.6, 0.86); T(E, 0.7, 1.16); continue }
        T(sp, 1.0, 0.70); T(M, 0.9, 0.98); T(L, 0.6, 0.80); T(sp, 1.0, 0.70); T(Rr, 0.6, 0.80); T(M, 0.9, 0.98);
        T(L, 0.5, 0.80); T(M, 0.8, 0.98); T(LE, 0.5, 1.16); T(M, 0.8, 0.98); T(E, 0.5, 1.26); T(LE, 0.5, 1.02); T(M, 0.8, 0.98); T(RE, 0.5, 1.16); T(E, 0.5, 1.26); T(M, 0.8, 0.98); T(Rr, 0.5, 0.80); T(RE, 0.5, 1.02);
        if (nah) for (const s of [-1, 1]) for (const u of [0.5, 0.78]) { const g = P(l * u, s * w * 0.5, -fall * l * (u - 0.32)), g2 = P(l * (u + 0.16), s * w * 0.18, -fall * l * (u - 0.14)), g3 = P(l * (u + 0.20), s * w * (u > 0.6 ? 0.95 : 1.25), -fall * l * (u + 0.06)); if (s > 0) { T(g, 0.6, 0.9); T(g3, 0.4, 1.22); T(g2, 0.7, 1.06) } else { T(g, 0.6, 0.9); T(g2, 0.7, 1.06); T(g3, 0.4, 1.22) } }
        // Unterseite dunkel, sonst sieht man von unten hindurch
        T(L, -0.5, 0.42); T(E, -0.6, 0.50); T([0, y - 0.1, 0], -0.8, 0.34); T(E, -0.6, 0.50); T(Rr, -0.5, 0.42); T([0, y - 0.1, 0], -0.8, 0.34) } } }

  // ---------- Rindenbilder, beim Start gerechnet (512 × 512: links Rinde, rechts ein dichtes Blätterkleid) ----------
  const BILD = {};
  function rinde(art) { if (BILD[art]) return BILD[art]; const c = document.createElement('canvas'), z = zufall(art.length * 77 + art.charCodeAt(0)); c.width = 512; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 512);
    g.save(); g.beginPath(); g.rect(0, 0, 236, 512); g.clip(); const grau = (v, a) => 'rgba(' + v + ',' + v + ',' + (v * 0.96 | 0) + ',' + a + ')', um = f => { for (const d of [-223, 0, 223]) { g.save(); g.translate(d, 0); f(); g.restore() } };   // 223 Punkte = einmal um den Stamm, darum ohne Naht
    if (art === 'birke') { for (let i = 0; i < 46; i++) { const x = z() * 223, y = z() * 512, w = 10 + z() * 46, h = 1.5 + z() * 3.5; um(() => { g.fillStyle = grau(60 + z() * 60 | 0, 0.75); g.beginPath(); g.ellipse(x, y, w / 2, h, (z() - 0.5) * 0.12, 0, 7); g.fill() }) } for (let i = 0; i < 9; i++) { const x = z() * 223, y = 330 + z() * 182, s = 10 + z() * 20; um(() => { g.fillStyle = grau(58, 0.8); g.beginPath(); g.moveTo(x - s, y); g.lineTo(x, y - s * 1.5); g.lineTo(x + s, y); g.lineTo(x, y + s * 0.8); g.fill() }) } }
    else { const T = { rissig: [90, 26, 2.6, 0.42], glatt: [38, 14, 1.8, 0.22], tief: [110, 34, 4.2, 0.55], schuppig: [130, 11, 2.6, 0.45] }[art];
      for (let i = 0; i < T[0] * 2.2; i++) { const x = z() * 223, y = z() * 512, l = T[1] * (1 + 2 * z()), b = T[2] * (0.6 + 0.8 * z()), k = (z() - 0.5) * 9, v = z() < 0.62 ? 70 : 255, a = T[3] * (0.5 + 0.7 * z()); um(() => { g.strokeStyle = v > 100 ? 'rgba(255,255,255,' + a + ')' : grau(v, a); g.lineWidth = b; g.lineCap = 'round'; g.beginPath(); if (art === 'glatt') { g.moveTo(x - l * 0.6, y); g.quadraticCurveTo(x, y + k * 0.4, x + l * 0.6, y) } else { g.moveTo(x, y - l); g.quadraticCurveTo(x + k, y, x - k * 0.5, y + l) } g.stroke() }) } }
    g.restore();
    /* Laub: unten dunkle, oben helle Blätter; Mittel nahe Weiß, damit die Farbe der Ecken gilt */
    g.save(); g.beginPath(); g.rect(248, 12, 264, 500); g.clip(); g.fillStyle = grau(150, 1); g.fillRect(248, 0, 264, 512); const lang = art === 'birke' ? 13 : 17, br = art === 'birke' ? 6 : art === 'rissig' ? 13 : 9;
    for (let i = 0; i < 1500; i++) { const x = 246 + z() * 268, y = z() * 516, v = 165 + i / 1500 * 62 + z() * 26 | 0; g.save(); g.translate(x, y); g.rotate(z() * 6.28); g.fillStyle = grau(v, 1); g.beginPath(); g.moveTo(-lang * 0.5, 0); g.quadraticCurveTo(0, -br, lang * 0.6, 0); g.quadraticCurveTo(0, br, -lang * 0.5, 0); g.fill(); g.restore() }
    g.restore(); g.fillStyle = '#fff'; g.fillRect(492, 0, 20, 14); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 4; if (o.farbraum === 'srgb') { if ('colorSpace' in t) t.colorSpace = 'srgb'; else t.encoding = THREE.sRGBEncoding } return BILD[art] = t }

  // ---------- Werkstoff ----------
  const ZEIT = { value: 0 }, STARK = { value: o.wind ? +o.wind : 0 }, FREI = { value: new THREE.Vector2(0, 0) };   // FREI: Abstand zur Figur, Stärke 0 … 1
  const WINDK = 'attribute float laub;\nuniform float bWind, bStark;\nvarying vec4 bSicht;\n', WINDT = `
  if (laub > 0.0) {
    #ifdef USE_INSTANCING
      vec2 bO = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);
    #else
      vec2 bO = vec2(0.0);
    #endif
    float bS = laub * bStark;
    transformed.x += bS * (sin(bWind * 1.1 + bO.x * 0.31 + bO.y * 0.17) * 0.055 + sin(bWind * 2.7 + transformed.y * 1.7 + transformed.z * 2.1 + bO.x) * 0.022);
    transformed.z += bS * (sin(bWind * 1.4 + bO.y * 0.27) * 0.035 + sin(bWind * 2.3 + transformed.x * 1.9 + bO.y) * 0.022);
  }`;
  // Laub vor der Laufkamera: weg im Umkreis von 2,2 m (voll da ab 3 m) und in einer Röhre von 1,3 m (2,1 m) um die Sichtlinie zur Figur. Alles hängt nur vom Ort ab, darum springt nichts.
  const SICHTF = `uniform vec2 bFrei;
varying vec4 bSicht;
/* 2 x 2 Punkte mit wenig Rauschen an den Übergängen: Der weiche Kronenrand im Bild-Durchgang (3 x 3 Punkte) macht daraus eine glatte Durchsicht */
float bRaster() { vec2 p = mod(floor(gl_FragCoord.xy), 2.0); float b = p.x < 0.5 ? (p.y < 0.5 ? 0.0 : 3.0) : (p.y < 0.5 ? 2.0 : 1.0); return (b + 0.35 + 0.3 * fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715))))) / 4.0; }
float bAus() { if (bSicht.w == 0.0 || bFrei.y <= 0.0) return 0.0;
  float nah = 1.0 - smoothstep(2.2, 3.0, length(bSicht.xyz)), roehre = (1.0 - smoothstep(1.3, 2.1, length(bSicht.xy))) * (1.0 - smoothstep(bFrei.x - 1.2, bFrei.x - 0.2, -bSicht.z));
  return max(nah, roehre) * bFrei.y * min(1.0, abs(bSicht.w) * 4.0); }
`;
  const mitWind = s => { s.uniforms.bWind = ZEIT; s.uniforms.bStark = STARK; s.uniforms.bFrei = FREI;
    s.vertexShader = WINDK + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + WINDT).replace('#include <project_vertex>', '#include <project_vertex>\n  bSicht = vec4(mvPosition.xyz, laub);');
    s.fragmentShader = SICHTF + s.fragmentShader.replace('void main() {', 'void main() {\n  float bWeg = bAus(); if (bWeg > 0.0 && bWeg > bRaster()) discard;') };
  const beid = f => f.split('gl_FrontFacing').join('true'), MAT = {};
  function mat(art) { const r = ARTEN[art].art; if (MAT[art]) return MAT[art]; const m = new THREE.MeshLambertMaterial({ vertexColors: true, map: rinde(r), side: THREE.DoubleSide });
    m.onBeforeCompile = function (s, R) { const P = THREE.Material.prototype.onBeforeCompile; if (P) P.call(this, s, R); mitWind(s);
      s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\n  if (laub <= 0.0) vColor.rgb = color.rgb;\n#endif');   // Farbton je Baum nur fürs Laub
      s.fragmentShader = beid(s.fragmentShader).replace('#include <normal_fragment_begin>', () => beid(THREE.ShaderChunk.normal_fragment_begin)) };   // Blätter sind von beiden Seiten gleich hell
    m.customProgramCacheKey = () => 'baeume2' + String(THREE.Material.prototype.onBeforeCompile); m.name = 'baum-' + art; return MAT[art] = m }

  const GEO = {}, ZIEL = { nah: 3000, mittel: 1000, fern: 150, weit: 24 };
  function baum(art, stufe, saat) { const A = ARTEN[art]; if (!A || !ZIEL[stufe]) throw new Error('Baum unbekannt: ' + art + ' ' + stufe); saat = saat || 1; const k = art + stufe + saat; if (GEO[k]) return GEO[k];
    const S = sammler(), z = zufall(saat * 31 + art.length * 7 + art.charCodeAt(0)), zb = zufall(saat * 57 + art.charCodeAt(1)), za = zufall(saat * 91 + 5), ziel = ZIEL[stufe] * (stufe === 'nah' ? o.dichte : 1), weit = stufe === 'weit';
    if (A.nadel) { if (!weit) stamm(S, A, z, stufe, stufe === 'fern' ? A.u + 1 : A.h * 0.8); fichte(S, A, zb, stufe) }
    else { const B = ballen(A, zb), oben = A.u + (A.h - A.u) * 0.72; if (A.st && !weit) aeste(S, A, za, B, stamm(S, A, z, stufe, oben), oben, stufe); krone(S, A, za, stufe, B, ziel) }
    const geo = S.fertig(); geo.name = 'baum-' + k; return GEO[k] = { geo, mat: mat(art), hoehe: A.h, radius: A.r, krone: A.u, stamm: A.st, dreiecke: S.P.length / 9 } }

  return { baum, mat, ARTEN, wind(t) { ZEIT.value = t }, staerke(v) { STARK.value = v }, sicht(d, k) { FREI.value.set(d, d > 0 ? (k == null ? 1 : k) : 0) },
    linien(m) { const v = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = function (s, R) { v.call(this, s, R); mitWind(s); s.fragmentShader = s.fragmentShader.replace(/}\s*$/, '  if (bWeg > 0.0) gl_FragColor.a = 0.25 - 0.08 * min(1.0, bWeg * 4.0);\n}') };   // halb ausgeblendetes Laub: kleineres Alpha, dort zeichnet lookStil keinen Umriss
      m.customProgramCacheKey = function () { return 'baumlinien' + (k ? k.call(this) : '') + String(v) }; return m } };
};
if (typeof module !== 'undefined' && module.exports) module.exports = BAUMSATZ;
