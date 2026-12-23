// Themen quer zu den Kapiteln: 🔧 Technische Mathematik (Metallberufe) und 🎓 Oberstufe (Fachhochschulreife).
// Schlüssel sind die festen Kennungen aus STUFE_ID. Kennungen nie umbenennen, auch 'tm' und 'os' nicht (stehen in Links und Spielständen).
// st: Kennung → [Basis im Bildungsgang tm (1/0), ein Satz, wofür]. Eine neue Stufe bekommt hier nur eine Zeile.
const THEMEN = {
  tm: { ic: '🔧', name: 'Technische Mathematik', wo: 'Im Betrieb', satz: 'Das Rechnen hinter Zeichnung, Tabellenbuch und Maschine. Gut für alle Metallberufe.', st: {
    stellenwert: [0, 'Maße auf Hundertstel lesen: 12,05 mm sind nicht 12,5 mm.'],
    brueche: [1, 'Rohrgewinde haben Maße in Zoll, zum Beispiel 3/4 Zoll.'],
    potenzen: [0, 'Kleine und große Einheiten: 1 Mikrometer sind 0,001 mm, 1 Kilonewton sind 1000 Newton.'],
    groessen: [1, 'In der Zeichnung stehen Millimeter, auf dem Bestellschein Meter und Kilogramm.'],
    massstab: [1, 'Zeichnungen lesen: 1 : 2 ist verkleinert, 5 : 1 ist vergrößert.'],
    dreisatz: [1, 'Masse und Preis nach Länge: Was wiegen 5 m Rohr, wenn 3 m schon gewogen sind?'],
    prozent: [1, 'Verschnitt, Ausschuss und Wirkungsgrad angeben.'],
    verhaeltnis: [0, 'Übersetzung bei Zahnrädern und Riemen.'],
    terme: [1, 'Formeln aus dem Tabellenbuch lesen und Zahlen einsetzen.'],
    gleichung: [1, 'Aus einer Formel die gesuchte Größe berechnen, zum Beispiel die Drehzahl.'],
    tabelle: [1, 'Richtwerte und Kennlinien richtig ablesen.'],
    koordinaten: [0, 'Bohrbilder bemaßen und Punkte im CNC-Programm angeben.'],
    linfkt: [1, 'Rüstkosten plus Kosten je Stück: Ab wann lohnt sich welche Maschine?'],
    winkel: [1, 'Winkel am Werkzeug: Freiwinkel, Keilwinkel und Spanwinkel ergeben zusammen 90°.'],
    flaeche: [1, 'Blech zuschneiden und den Materialbedarf bestimmen.'],
    thales: [0, 'Fehlende Winkel in der Zeichnung und Gehrungen bestimmen.'],
    pythagoras: [1, 'Diagonalen nachmessen: Ist der Rahmen rechtwinklig?'],
    strahlensatz: [0, 'Verjüngung bei Kegeln und Keilen.'],
    kreis: [1, 'Weg der Schneide bei einer Umdrehung, Länge eines gebogenen Rohrs.'],
    trigo: [0, 'Schrägen anreißen, Neigungen einstellen, Kräfte zerlegen.'],
    quader: [1, 'Volumen mal Dichte ergibt die Masse.'],
    prisma: [1, 'Masse von Profilen: Querschnitt mal Länge mal Dichte.'],
    pyramide: [0, 'Rundstahl ist ein Zylinder, eine Senkung ein Stück vom Kegel.'],
    mittelwert: [1, 'Eine Messreihe beurteilen: Wo liegt die Mitte, wie weit streut sie?'],
    boxplot: [0, 'Die Streuung von zwei Maschinen vergleichen.']
  }, dazu: [
    { t: 'Messschieber-Trainer', url: 'https://turingtumble.github.io/werkstatt-trainer/messschieber.html' },
    { t: 'Winkel am Schneidkeil', url: 'https://turingtumble.github.io/werkstatt-trainer/schneidkeil.html' }
  ] },
  os: { ic: '🎓', name: 'Für die Oberstufe', wo: 'In der Oberstufe', satz: 'Was du für die Fachhochschulreife sicher können solltest, bevor Ableitung, Integral und Vektoren kommen.', st: {
    rational: [0, 'Bruchrechnen und Klammern in jedem längeren Term.'],
    potenzen: [0, 'Ableiten heißt mit Hochzahlen rechnen.'],
    terme: [0, 'Funktionsterme aufstellen und einsetzen.'],
    gleichung: [0, 'Nullstellen berechnen.'],
    binome: [0, 'Terme umformen, etwa bei der Steigung zwischen zwei Punkten.'],
    lgs: [0, 'Eine Funktion aus drei Punkten bestimmen, Lage von Geraden und Ebenen prüfen.'],
    quadgleich: [0, 'Nullstellen und Hochpunkte finden.'],
    tabelle: [0, 'Aus Messwerten eine passende Funktion machen.'],
    koordinaten: [0, 'Punkte im Raum bekommen drei Koordinaten.'],
    linfkt: [0, 'Die Steigung einer Geraden führt zur Ableitung.'],
    quadfkt: [0, 'Die Parabel ist die erste Kurve, die du genau untersuchst.'],
    expfkt: [0, 'Wachstum und Zerfall, später mit der e-Funktion.'],
    flaeche: [0, 'Das Integral misst die Fläche unter einer Kurve.'],
    pythagoras: [0, 'Die Länge eines Vektors berechnen.'],
    mittelwert: [0, 'Führt zu Erwartungswert und Standardabweichung.'],
    laplace: [0, 'Grundlage für alle Wahrscheinlichkeiten.'],
    baum: [0, 'Aus dem Baum wird die Bernoulli-Kette.']
  }, dazu: [
    { t: 'Ableitung und Integral auf der E-Kartbahn', ort: 'oval', spiel: 'formel', marke: 'Telemetrie-Labor' },
    { t: 'Das große Brett am Galtonberg', ort: 'hang', spiel: 'galton', marke: 'Das große Brett' },
    { t: 'Die Kante finden: zwei Ebenen im Raum', url: 'https://turingtumble.github.io/werkstatt-trainer/schnittgerade.html' }
  ] }
};
BG.tm = { anl: 'A', name: 'Ausbildung Metall, Technische Mathematik', basis: STUFEN.filter(s => (THEMEN.tm.st[s.id] || [])[0]).map(s => s.nr) };
