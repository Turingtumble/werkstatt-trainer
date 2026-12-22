// Beta-Test-Studio: Diese Liste speist die Übersicht (../index.html) und die Spielseite (../spiel.html).
// Neues Spiel: Zeile ergänzen, Bild 640 × 360 als bild/<id>.jpg ablegen. Kennungen (id) nicht umbenennen, sie stecken in Links.
// tasten: true = nur mit Tastatur und Maus spielbar (geraet: anderer Text dafür). vorschau: true = noch in Arbeit.
// versteckt: true = noch nicht für Lernende, nur in der Ansicht ../?alle sichtbar. Zum Freigeben den Eintrag löschen.
// pause: Knöpfe des Spiels für Pause und Weiter, damit es anhält, während die Leiste nachfragt (ausser: nicht, wenn das sichtbar ist).
// menue: Die Leiste zeigt „☰ Menü“, weil das Spiel selbst beim Spielen keinen beschrifteten Weg ins Menü zeigt.
//        true = öffnet die Pause, sonst ruf = Objekt im Spiel mit menu() und ausser = daran erkennt man das offene Menü.
window.STUDIO = {
  gruppen: [
    { id: 'sofort', name: 'Sofort losspielen', satz: 'In etwa 10 Minuten angezockt. Gerechnet wird erst später oder nebenbei.' },
    { id: 'aufbau', name: 'Aufbauspiele', satz: 'Hier brauchst du Zeit zum Reinkommen, etwa eine Stunde.' },
    { id: 'raetsel', name: 'Rätsel', satz: 'Hier geht es nur mit richtigen Antworten weiter.' },
    { id: 'missionen', name: 'Missionen', satz: 'Du bist unterwegs und hast einen Auftrag.', leer: 'Die ersten Missionen sind noch in Arbeit und kommen später dazu.' },
  ],
  spiele: [
    { id: 'formel', gruppe: 'sofort', name: 'Formel m', thema: 'Lineare Funktionen', satz: 'Busausflug zur E-Kartbahn Hemer: Du fährst gegen drei andere Karts. In der Werkstatt schaltest du mit Rechnen neue Strecken frei.', datei: 'studio/formel.html', pause: { knopf: '#rpause', weiter: '#rgo', ausser: '#rgo' } },
    { id: 'block', gruppe: 'aufbau', name: 'Blockwelt', thema: 'Bauen und Messen', satz: 'Eine Welt aus Würfeln zum Abbauen und Bauen. In den Missionen wird genau das gebaut, was du ausrechnest.', datei: 'studio/block.html' },
    { id: 'mondsprung', gruppe: 'sofort', name: 'Mondsprung', thema: 'Brüche, ab Abschnitt 4', satz: 'Jump’n’Run im Takt der Musik, mit einem Sechstel der Schwerkraft.', datei: 'mondsprung.html', menue: true, pause: { knopf: '#btnPause', weiter: '#btnResume', ausser: '.layer:not(.hidden)' }, tipp: 'Wartet auch im großen Krater der Mission „Gestrandet auf dem Mond“.' },
    { id: 'querpass', gruppe: 'sofort', name: 'Querpass', thema: 'Winkel, Verhältnisse und Prozente, in der Werkstatt', satz: 'Roboterfußball in der Sporthalle: Liga, Pokal, Training oder zu zweit an einem Gerät. Dein Roboter kann auch seitwärts fahren.', datei: 'querpass.html', tipp: 'Zu zweit geht nur mit Tastatur oder zwei Gamepads.', pause: { knopf: '#bPause', weiter: '#bWeiter', ausser: '.ov:not(.hide)' }, vorschau: true },
    { id: 'mondstation', gruppe: 'aufbau', name: 'Mondstation', thema: 'Planen und Überschlagen', satz: 'Baue eine Station auf dem Mond und sieh im Zeitraffer, ob Strom und Wasser reichen.', datei: 'mondstation.html', vorschau: true },

    { id: 'galton', gruppe: 'raetsel', name: 'Galtonberg', thema: 'Wahrscheinlichkeit', satz: 'Eine riesige Kugelbahn vom Gipfel bis ins Tal. An jeder Station entscheidet der Zufall, und du rechnest nach.', datei: 'studio/galton.html' },
    { id: 'gang', gruppe: 'raetsel', name: 'Der endlose Gang', thema: 'Fehler finden, Klasse 5 bis 10', satz: 'Ein Kellergang mit sechs Plakaten. Steckt in einem ein Fehler, drehst du um. Sonst gehst du weiter.', datei: 'studio/gang.html', menue: { ruf: '__EG', ausser: '[data-s]' }, tipp: 'Zu gruselig? Im Startfenster lässt sich die Stimmung wechseln.' },
    { id: 'backrooms', gruppe: 'raetsel', name: 'Backrooms', thema: 'Kopfrechnen, alle Themen', satz: 'Ein gelbes Labyrinth. Die Türen öffnen sich nur, wenn die Antwort stimmt.', datei: 'studio/backrooms.html', menue: { ruf: '__VB', ausser: '[data-l]' }, tipp: 'Zu gruselig? Im Startfenster lässt sich die Stimmung wechseln.' },
    { id: 'escape', gruppe: 'raetsel', name: 'Boxengassen-Escape', thema: 'Zuordnungen', satz: 'Acht Stationen, acht Buchstaben, ein Passwort. Die Uhr läuft, und jeder Fehler kostet zehn Sekunden.', datei: 'studio/escape.html' },
    { id: 'parabel', gruppe: 'raetsel', name: 'Parabel-Labor', thema: 'Quadratische Funktionen, Klasse 10', satz: 'Neun kurze Stationen: erst vermuten, dann ausprobieren, dann erklären.', datei: 'studio/parabel.html' },

    { id: 'mond', gruppe: 'missionen', name: 'Gestrandet auf dem Mond', thema: 'Erkunden, Rechnen nur beim Stationsbau', satz: 'Steuere von der Schule aus einen Androiden über den Mond. Finde drei Raketenteile und bring ihn heil nach Hause. Wenn du magst, baust du dort deine eigene Station.', datei: 'mond.html', pause: { knopf: '#bMenu', weiter: '#tafel button' }, tipp: 'Mit dem Kraterspiel Mondsprung.' },
    { id: 'londonzug', gruppe: 'missionen', name: 'London: Eine Mütze für Big Ben', thema: 'Strahlensatz, Maßstab und Einheiten', satz: 'Ella hat dem Rathaus von Chester ein Foto versprochen: Big Ben mit Bommelmütze. Such die passende Mütze und die passende Stange, dann drück um acht ab.', datei: 'london-zug.html', pause: { knopf: '#bMenu', weiter: '#mZ', ausser: '#ov:not(.hide)' }, vorschau: true },
    { id: 'chester', gruppe: 'missionen', name: 'Chester: Meet me under the clock', thema: 'Maßstab, Gefälle in Prozent, Einheiten und Englisch', satz: 'Besuche deine Schwester Ella in Chester. Erkunde die Stadt zu Fuß und spanne mit ihrem Team eine Seilkamera über die Straße.', datei: 'chester.html', pause: { knopf: '#bMenu', weiter: '[data-zu]', ausser: '#ov:not(.hide)' }, vorschau: true },
    { id: 'sorpekapelle', gruppe: 'missionen', name: 'Sorpesee: Die Kapelle muss übers Wasser', thema: 'Tragkraft, Hebel, Median und Boxplot', satz: 'Núria hat 200 Plakate aufgehängt, ein Boot hat sie nicht. Bau mit Bootsverleiher Jupp ein Floß aus Fässern und bring die Blaskapelle trocken zur Seebühne.', datei: 'sorpekapelle.html', pause: { knopf: '#bMenu', weiter: '[data-zu]', ausser: '#ov:not(.hide)' }, vorschau: true },
    { id: 'offroad', gruppe: 'missionen', versteckt: true, name: 'Offroad m', thema: 'Lineare Gleichungssysteme', satz: 'Mit dem Monstertruck durchs Gelände. Über die Schluchten kommst du nur, wenn der Pfeiler richtig steht.', datei: 'studio/offroad.html' },
    { id: 'london', gruppe: 'missionen', versteckt: true, name: 'London mit dem Roboter', thema: 'Gemischte Themen', satz: 'Die größte Stadt im Studio. Ellas Antenne ist kaputt, die Aufträge sind in ganz Westminster verteilt.', datei: 'studio/london.html' },
    { id: 'menden', gruppe: 'missionen', versteckt: true, name: 'Menden', thema: 'Daten und Mittelwerte', satz: 'Jule baut eine Empfangsstation. Hol Teile aus dem Lager, miss den Wind und achte auf den Akku.', datei: 'studio/menden.html', tasten: true },
    { id: 'berlin', gruppe: 'missionen', versteckt: true, name: 'Berlin', thema: 'Prozente, Kreis und Kugel, Politik', satz: 'Mit dem Roboter vom Brandenburger Tor zum Fernsehturm, mit vier Aufträgen unterwegs.', datei: 'studio/berlin.html', tasten: true },
    { id: 'nrw', gruppe: 'missionen', versteckt: true, name: 'Wuppertal und Düsseldorf', thema: 'Funktionen, Maßstab, Pythagoras', satz: 'Schwebebahn, Rheinbrücke, Rheinturm und Fähre: sechs Aufträge in zwei Städten.', datei: 'studio/nrw.html', tasten: true },
    { id: 'sorpesee', gruppe: 'missionen', versteckt: true, name: 'Sorpesee', thema: 'Daten und Diagramme', satz: 'Lieferungen vergleichen und ein Seefest planen. Hier fehlen noch Wegpfeile, schau öfter auf die Karte.', datei: 'studio/sorpesee.html', tasten: true, vorschau: true },
    { id: 'mondflug', gruppe: 'missionen', versteckt: true, name: 'Mondexpedition', thema: 'Gemischte Kurzaufgaben', satz: 'Raketenstart vom Schuldach, fünf Mondproben einsammeln und wieder nach Hause.', datei: 'schulgelaende.html', start: 'mond', tasten: true, vorschau: true },

    { id: 'schule', name: 'Schulgelände in 3D', thema: 'Alle Themen', satz: 'Dein erster Tag an der neuen Schule: Komm mit dem Bus an, lass dir von Lina den Weg zeigen und hol dir drei Stempel für deinen Laufzettel. Daran wird parallel weitergebaut.', datei: 'schulgelaende.html', tasten: true, geraet: 'am besten am PC, Laufen geht auch per Touch', vorschau: true },
  ],
};
