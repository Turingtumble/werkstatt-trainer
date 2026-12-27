// Suche nach Mathe-Themen: Suchwörter je Stufe und der Vergleich, der auch Tippfehler verzeiht („Pytagoras“).
// Dieselbe Datei steckt in der Karriere des Schulgeländes. Kein Zugriff auf die Seite, nur Texte.
// Neue Stufe: eine Zeile mit den Wörtern, die jemand eintippen würde. Schlüssel sind die festen Kennungen aus STUFE_ID, nie umbenennen.
const SUCHWORTE = {
  stellenwert: 'Komma Kommazahl Dezimalbruch Zehntel Hundertstel Runden Stellenwerttafel mal 10 100 1000',
  malteilen: 'Malnehmen Multiplizieren Dividieren Division Multiplikation Geteilt Grundrechenarten',
  bruchzahl: 'Bruch Zahlenstrahl Zähler Nenner Bruchteil',
  bdp: 'Umwandeln Bruch in Prozent Kommazahl',
  brueche: 'Bruch Bruchteil Anteil Zähler Nenner Kürzen Erweitern Bruchrechnen Zoll',
  teilbarkeit: 'ggT kgV Primzahl Teiler Vielfache Kommutativgesetz Distributivgesetz',
  negativ: 'Minus Minuszahlen Vorzeichen Temperatur ganze Zahlen',
  rational: 'Bruchrechnen Minus mal Minus Vorzeichen Klammern',
  potenzen: 'Hochzahl Exponent Quadratwurzel Wurzelziehen Potenzgesetze Mikrometer Vorsilben Kilo Mega Milli wissenschaftliche Schreibweise',
  groessen: 'cm in m mm dm km ml Einheiten Umrechnen Länge Meter Zentimeter Millimeter Kilometer Liter Gramm Kilogramm Minuten Stunden Zeit Masse Gewicht',
  massstab: 'Karte Plan Zeichnung Vergrößerung Verkleinerung 1:100',
  dreisatz: 'Zuordnung proportional antiproportional umgekehrt Verhältnis Preis pro Stück',
  prozent: 'Prozent Prozente Prozentwert Prozentsatz Grundwert Rabatt Mehrwertsteuer Gefälle Verschnitt Wirkungsgrad',
  verhaeltnis: 'Übersetzung Zahnrad Zahnräder Getriebe Riemen Mischung Mischungsverhältnis Drehzahl',
  zinsen: 'Zinsrechnung Zinssatz Kapital Sparen Kredit Zinseszins Geld',
  terme: 'Term Variable Formel einsetzen Buchstabenrechnen',
  gleichung: 'Gleichung lösen Gleichungen Waage nach x auflösen Nullstelle',
  binome: 'binomisch Klammern auflösen ausmultiplizieren ausklammern faktorisieren',
  lgs: 'LGS Gleichsetzungsverfahren Einsetzungsverfahren Additionsverfahren zwei Unbekannte Schnittpunkt Gleichungssystem',
  quadgleich: 'pq-Formel Mitternachtsformel abc-Formel quadratische Ergänzung Nullstellen Satz von Vieta',
  tabelle: 'Diagramm Graph ablesen Kennlinie Wertetabelle Schaubild',
  koordinaten: 'Koordinatensystem x-Achse y-Achse Punkte eintragen CNC Bohrbild',
  linfkt: 'Gerade Geraden Steigung y-Achsenabschnitt Steigungsdreieck Funktionsgleichung y = mx + b Tarif Geschwindigkeit',
  quadfkt: 'Parabel Scheitelpunkt Scheitelpunktform Normalform Normalparabel Hochpunkt',
  expfkt: 'exponentiell Wachstum Zerfall Halbwertszeit e-Funktion Exponentialfunktion',
  winkel: 'Geometrie Grad Winkel messen Spiegelung Achsenspiegelung Drehung Verschiebung Freiwinkel Keilwinkel Spanwinkel symmetrisch',
  flaeche: 'Geometrie Flächeninhalt Rechteck Quadrat Dreieck Trapez Parallelogramm Quadratmeter',
  thales: 'Geometrie Winkelsumme Nebenwinkel Stufenwinkel Wechselwinkel Dreieck konstruieren Gehrung Satz des Thales',
  pythagoras: 'Geometrie rechtwinklig Hypotenuse Kathete Diagonale a² + b² = c² Dreieck Seitenlänge',
  strahlensatz: 'Geometrie Strahlensätze ähnlich Schatten Höhe messen Verjüngung Vergrößerungsfaktor',
  kreis: 'Geometrie Umfang Kreisfläche Pi Radius Durchmesser Kreisumfang Bogenlänge',
  trigo: 'Geometrie Trigonometrie Winkelfunktionen sin cos tan Neigung Sinussatz Kosinussatz',
  quader: 'Geometrie Würfel Rauminhalt Kubikmeter Volumen Dichte Oberfläche',
  prisma: 'Geometrie Prisma Volumen Rauminhalt Querschnitt Profil',
  pyramide: 'Geometrie Volumen Rauminhalt Zylinder Kegel Rundstahl Rohr Senkung Dichte',
  kugel: 'Geometrie Volumen Rauminhalt Oberfläche Halbkugel',
  mittelwert: 'Durchschnitt arithmetisches Mittel Zentralwert Ausreißer Streuung Standardabweichung Messreihe Statistik',
  boxplot: 'Quartil relative Häufigkeit absolute Häufigkeit Kreisdiagramm Statistik Streuung',
  laplace: 'Wahrscheinlichkeit Zufall Würfel Münze Stochastik Glücksrad Zufallsversuch',
  baum: 'Pfadregel Pfadregeln Wahrscheinlichkeit Baumdiagramme Stochastik zweistufig Ziehen mit Zurücklegen',
  vierfeld: 'Vierfeldertafeln bedingte Wahrscheinlichkeit Statistik abgeschnittene Achse Stochastik'
};
const SUCHE = (() => {
  // Gleich klingende Schreibweisen zusammenlegen: Groß und klein, Umlaute, th/t, ph/f, y/i, Doppelbuchstaben
  const norm = t => String(t).toLowerCase().replace(/²/g, '2').replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/(\w)-(?=\w)/g, '$1').replace(/th/g, 't').replace(/ph/g, 'f').replace(/y/g, 'i').replace(/([a-z])\1/g, '$1');
  const FUELL = new Set('der die das des dem den ein eine einen und oder von vom zu zum zur mit im in am an auf fuer wie man was ist ich moechte will aufgabe aufgaben spiel spiele ueben rechnen berechnen lernen mate matematik'.split(' '));
  const teile = t => norm(t).split(/[^a-z0-9]+/).filter(Boolean);
  const worte = t => { const alle = teile(t), kern = alle.filter(w => !FUELL.has(w)); return kern.length ? kern : alle };
  // Höchstens n Tippfehler: fehlender, falscher oder vertauschter Buchstabe
  function nah(a, b, n) {
    if (Math.abs(a.length - b.length) > n) return false;
    let v2 = [], v = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const z = [i];
      for (let j = 1; j <= b.length; j++) {
        z[j] = Math.min(v[j] + 1, z[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) z[j] = Math.min(z[j], v2[j - 2] + 1);
      }
      v2 = v; v = z;
    }
    return v[b.length] <= n;
  }
  // Ein gesuchtes Wort in einer Wortliste? grob: auch mit Tippfehler
  const drin = (w, liste, grob) => liste.some(x => x.startsWith(w) || (w.length >= 5 && x.includes(w)) || (w.length >= 6 && x.length >= 5 && w.startsWith(x))
    || (grob && w.length >= 5 && x.length >= 5 && (nah(w, x, w.length >= 8 ? 2 : 1) || nah(w, x.slice(0, w.length), 1))));
  return { teile, worte, drin, alle: (frage, liste, grob) => frage.every(w => drin(w, liste, grob)) };
})();
