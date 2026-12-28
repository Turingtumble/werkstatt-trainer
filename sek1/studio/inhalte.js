// Was der Filter auf der Startseite außer den Spielen aus liste.js findet. Fachräume und Blockwelt-Aufträge kommen von selbst aus dem Schulgelände (bauen.mjs).
// Neuer Inhalt: eine Zeile. Er erscheint erst, wenn er wirklich online ist (marke, geprüft von bauen.mjs).
//   kann:  Kennung der Stufe oder des Zusatzthemas → was genau man dort damit macht ('' = darum geht es)
//   fuer:  nur nötig, wenn die Zielgruppe nicht aus den Stufen folgt. gl = Grundlagen, tm = Technische Mathematik, os = Oberstufe
//   marke: [Datei, Text]. Der Inhalt erscheint, sobald der Text in der Datei steht.
//   link:  ab dem Ordner sek1/. Im Schulgelände: raum=<Kennung> Fachraum, auftrag=<Kennung> Mission (die Goldspur führt hin), ort=<Ort> Fenster dieses Ortes. In den Spielen: kapitel=<Name> öffnet ein Zusatzkapitel, wenn das Spiel #<Name> versteht.
window.INHALTE = {
  // Themen, die keine Stufe der Karriere sind. In der Themenwahl stehen sie nur, wenn es dazu etwas gibt.
  zusatz: {
    umstellen: { name: 'Formeln umstellen', fuer: ['tm', 'os'], worte: 'Formel umstellen umformen auflösen nach einer Größe Drehzahl Schnittgeschwindigkeit Tabellenbuch' },
    ableitung: { name: 'Ableitung und Integral', fuer: ['os'], worte: 'Ableiten Differentialrechnung Differenzialrechnung Integralrechnung Stammfunktion Steigung im Punkt momentane Änderungsrate Hauptsatz Tangente' },
    binomial: { name: 'Binomialverteilung', fuer: ['os'], worte: 'Bernoulli Bernoulli-Kette Erwartungswert n über k Binomialkoeffizient Stochastik Wahrscheinlichkeit' },
    denken: { name: 'Muster erkennen und vorausdenken', fuer: ['gl', 'tm', 'os'], worte: 'Rätsel des Tages täglich Spielecke Schach Zauberwürfel Rubik 2048 Nonogramm Viererlei Brettspiel Denkspiel Strategie Logik Knobeln Gehirntraining' },
    vektoren: { name: 'Vektoren, Geraden und Ebenen', fuer: ['os'], worte: 'Vektor Vektorrechnung lineare Algebra analytische Geometrie Schnittgerade Ebene Skalarprodukt Ortsvektor' },
  },
  liste: [
    // Missionen und Zusatzkapitel in den Spielen
    { id: 'wetterstation', art: 'mission', name: 'Rosti soll aufs Dach', satz: 'Auf dem Schulgelände: Herr Brandt braucht deine Windwerte. Neu dort? Hol dir zuerst einen Stempel für den Laufzettel.', bild: 'schule', link: 'spiel.html?s=schule&auftrag=mittelwert', kann: { mittelwert: '' }, marke: ['schulgelaende.html', 'Rosti soll aufs Dach'] },
    { id: 'teilelager', art: 'mission', name: 'Licht für den Hahn', satz: 'Auf dem Schulgelände: Jule wartet auf deine Bestellung. Neu dort? Hol dir zuerst einen Stempel für den Laufzettel.', bild: 'schule', link: 'spiel.html?s=schule&auftrag=prozent', kann: { prozent: '' }, marke: ['schulgelaende.html', 'Licht für den Hahn'] },
    { id: 'telemetrie', art: 'mission', name: 'Telemetrie-Labor in Formel m', satz: 'Werte deine eigene Fahrt aus. Tippe in Formel m ganz unten auf „Schon in der Oberstufe?“.', bild: 'formel', link: 'spiel.html?s=formel', kann: { ableitung: '' }, marke: ['studio/formel.html', 'Telemetrie-Labor'] },
    { id: 'grossesbrett', art: 'mission', name: 'Das große Brett am Galtonberg', satz: 'Wie viele Kugeln landen wo? Tippe im Menü des Galtonbergs auf „Schon in der Oberstufe?“.', bild: 'galton', link: 'spiel.html?s=galton', kann: { binomial: '' }, marke: ['studio/galton.html', 'Das große Brett'] },
    { id: 'seilkamera', art: 'mission', name: 'Die Seilkamera', satz: 'Bring der Kamera Linse mit Vektoren das Fliegen bei, bis sie das Pokalfinale filmt.', bild: 'querpass', link: 'spiel.html?s=querpass&kapitel=seilkamera', kann: { vektoren: '' }, worte: 'Kräfte Gleichungssystem Kreuzprodukt Betrag', marke: ['querpass.html', 'SEILKAMERA-ANFANG'] },
    { id: 'labor-wetter', art: 'mission', name: 'Hält das Wetter fürs Schulfest?', satz: 'Im Versuchslabor: Sag mit echten Messwerten vorher, wann der Regen kommt, und prüfe deine Regel an neuen Tagen.', bild: 'schule', link: 'spiel.html?s=schule&ort=mensa', kann: { linfkt: 'Gerade durch Messpunkte legen und weiterführen' }, worte: 'Versuchslabor Wetter Regen Vorhersage Modell Modellieren Geschwindigkeit Experiment', marke: ['schulgelaende.html', 'VERSUCHSLABOR SEITEN'] },
    { id: 'labor-maschine', art: 'mission', name: 'Die Maschine spinnt', satz: 'Im Versuchslabor: Finde mit Deniz heraus, warum die Drehmaschine Ausschuss macht, und stell sie richtig ein.', bild: 'schule', link: 'spiel.html?s=schule&ort=mensa', kann: { linfkt: 'Formel für die Korrektur aufstellen', groessen: 'Millimeter und Zentimeter', umstellen: '' }, worte: 'Versuchslabor Drehmaschine Toleranz Temperatur Wärmeausdehnung Ausschuss Modell Experiment', marke: ['schulgelaende.html', 'VERSUCHSLABOR SEITEN'] },
    // Übungen aus dem Werkstatt-Trainer
    { id: 'messschieber', art: 'uebung', name: 'Messschieber-Trainer', satz: 'Lies Maße ab oder stelle sie selbst ein.', link: '../messschieber.html', kann: { stellenwert: 'Maße auf Zehntel und Hundertstel ablesen', groessen: 'Millimeter ablesen' }, worte: 'Messschieber Schieblehre Nonius' },
    { id: 'schneidkeil', art: 'uebung', name: 'Schneidkeil-Werkstatt', satz: 'Verstelle Freiwinkel und Spanwinkel und rechne den dritten Winkel aus.', link: '../schneidkeil.html', kann: { winkel: '' }, worte: 'Schneidkeil Zerspanung' },
    { id: 'tangram', art: 'uebung', name: 'Tangram-Werkstatt', satz: 'Lege Figuren aus sieben Teilen und vergleiche ihre Flächen.', link: '../tangram-werkstatt.html', kann: { flaeche: 'Flächen vergleichen' }, worte: 'Tangram Formen' },
    { id: 'schnittgerade', art: 'uebung', name: 'Die Kante finden', satz: 'Bestimme, wo zwei Bleche einer Absaughaube aneinanderstoßen.', link: '../schnittgerade.html', fuer: ['os'], kann: { vektoren: '', lgs: 'zwei Gleichungen mit drei Unbekannten' } },
    { id: 'wuerfel', art: 'uebung', name: 'Zufall und zwei Würfel', satz: 'Wirf zwei Würfel und finde günstige Paare im 36er-Raster.', link: '../zufall-wuerfel.html', kann: { laplace: '' } },
    { id: 'haeufigkeit', art: 'uebung', name: 'Häufigkeit und Laplace kompakt', satz: 'Alle Aufgaben zu Häufigkeit, Laplace und Prognose zum Wiederholen.', link: '../woche1-kompakt.html', kann: { laplace: '' }, worte: 'relative Häufigkeit Prognose' },
    { id: 'gegenereignis', art: 'uebung', name: 'Gegenteil-Profi', satz: 'Finde zu jedem Ereignis das genaue Gegenteil und rechne damit.', link: '../gegenereignis.html', kann: { laplace: 'Gegenereignis' } },
    { id: 'undoder', art: 'uebung', name: 'UND/ODER-Detektiv', satz: 'Färbe Mengenbilder und rechne ohne doppeltes Zählen.', link: '../und-oder.html', kann: { laplace: 'UND und ODER bei Ereignissen' }, worte: 'Additionssatz Schnitt Vereinigung' },
    { id: 'fhr-gegenereignis', art: 'uebung', name: 'Gegenereignis am Roulette', satz: 'Mit dem Gegenteil eines Ereignisses schneller zum Ziel.', link: '../fhr-gegenereignis.html', fuer: ['os'], kann: { laplace: 'Gegenereignis' } },
    { id: 'fhr-undoder', art: 'uebung', name: 'UND/ODER am Glücksrad', satz: 'Färbe Mengenbilder, sortiere Ergebnisse ein und zähle nichts doppelt.', link: '../fhr-und-oder.html', fuer: ['os'], kann: { laplace: 'UND und ODER bei Ereignissen' }, worte: 'Additionssatz Schnitt Vereinigung' },
    { id: 'fhr-vierfeld', art: 'uebung', name: 'Vierfeldertafel-Werkstatt', satz: 'Ergänze fehlende Zahlen und mach aus einem Text eine Tafel.', link: '../fhr-vierfeldertafel.html', fuer: ['os'], kann: { vierfeld: '' } },
    { id: 'farbenrad', art: 'uebung', name: 'Farbenrad', satz: 'Dreh zweimal am Rad und löse danach das Quiz zum Baum.', link: '../farbenrad.html', kann: { baum: '' } },
    { id: 'baumwerkstatt', art: 'uebung', name: 'Baum-Werkstatt', satz: 'Zieh Lose mit und ohne Zurücklegen und lass deinen Baum prüfen.', link: '../baum-werkstatt.html', kann: { baum: '' } },
    { id: 'baumgang', art: 'uebung', name: 'Baum-Gang', satz: 'Finde in einem Flur in 3D die Fehler in Baumdiagrammen.', link: '../baum-gang.html', kann: { baum: '' } },
    { id: 'messreihe', art: 'uebung', name: 'Messreihen-Profi', satz: 'Berechne Mittelwert, Median, Spannweite und Standardabweichung.', link: '../messreihe.html', kann: { mittelwert: '' } },
    { id: 'ausreisser', art: 'uebung', name: 'Ausreißer-Schieber', satz: 'Wie reagieren Mittelwert und Median auf einen Ausreißer?', link: '../ausreisser.html', kann: { mittelwert: '' } },
    { id: 'duell', art: 'uebung', name: 'Maschinen-Duell', satz: 'Welche von zwei Maschinen arbeitet gleichmäßiger?', link: '../maschinen-duell.html', kann: { mittelwert: 'Streuung und Standardabweichung' } },
    { id: 'pruefgang', art: 'uebung', name: 'Prüfgang', satz: 'Finde in einem Flur in 3D die Fehler in Prüfprotokollen.', link: '../pruefgang.html', kann: { laplace: 'Häufigkeit und Ereignisse', mittelwert: 'Messreihen' } },
    { id: 'diagramm', art: 'uebung', name: 'Diagramm-Detektiv', satz: 'Entlarve Diagramme, die mehr versprechen, als die Zahlen hergeben.', link: '../diagramm-detektiv.html', kann: { vierfeld: 'Diagramme, die täuschen', tabelle: 'Diagramme kritisch lesen', prozent: 'Zunahme in Prozent' } },
  ],
};
