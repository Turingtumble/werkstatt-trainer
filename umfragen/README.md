# Umfragen (Fragen hier, Antworten auf dem Schulserver)

- Umfrage für Lernende: `https://turingtumble.github.io/werkstatt-trainer/umfragen/?u=<id>`
- Auswertung (Code nötig): `https://turingtumble.github.io/werkstatt-trainer/umfragen/auswertung.html?u=<id>`
- Übersicht aller eigenen Umfragen: `.../umfragen/auswertung.html` (ohne `?u=`)

Die Antworten gehen anonym an `https://hbk-digital.de/I40/umfragen/api.php` und liegen nur dort.
Auf GitHub liegen nur die Fragen. Neue Umfrage = neue Datei `<id>.json` hier, kein Server-Upload.

## Aufbau einer Umfrage-Datei `<id>.json`

```json
{
  "id": "gleich-wie-dateiname",        // a–z, 0–9, Bindestrich, 3–48 Zeichen
  "titel": "…", "untertitel": "…",
  "anrede": "ihr",                      // "du", "ihr" oder "Sie"
  "einleitung": "Absatz.\n\nNoch ein **fetter** Absatz.",
  "kasten": "optional, grüner Kasten unter der Einleitung",
  "fragen": [
    { "id": "f1", "typ": "skala", "titel": "Wie findet ihr …?",
      "items": ["A", { "t": "B", "d": "Erklärung" }], "stufen": ["gut", "geht so", "eher nicht"] },
    { "id": "f2", "typ": "einfach", "titel": "…", "optionen": ["…", "…"], "andere": true },
    { "id": "f3", "typ": "mehrfach", "titel": "…", "optionen": ["…"], "max": 2, "pflicht": false },
    { "id": "f4", "typ": "text", "titel": "…", "schreibhilfe": "„Mir hilft …, weil …“", "max_zeichen": 600 }
  ],
  "schluss": "Text über dem Absenden-Knopf",
  "danke": "optional, Text nach dem Absenden",
  "offen": true,                        // false = keine Antworten mehr
  "bis": "2027-01-15",                  // optional: danach automatisch zu
  "verfall_tage": 30,                   // Server löscht danach (höchstens 60)
  "max_antworten": 60,                  // höchstens 200
  "besitzer": "standard",               // welcher Code aus config.php auswerten darf
  "fusszeile": "Herr … · Fach · Umfrage … · v1.0"
}
```

Kommentare (`//`) oben nur zur Erklärung, in echten Dateien weglassen.
`pflicht` ist ohne Angabe bei skala/einfach/mehrfach `true`, bei text `false`.

## Regeln
- Keine Namen abfragen, keine Freitextfrage nach Personen. Klassen nicht im Dateinamen nennen, wenn es sich vermeiden lässt.
- Läuft eine Umfrage schon, Fragen und Optionen nicht mehr umstellen oder löschen (Antworten hängen an `id` und Reihenfolge). Neue Fassung = neue `id`.
- Beenden über `"offen": false` oder „Umfrage schließen“ in der Auswertung, nicht durch Löschen der Datei.
- Der Server holt die Datei höchstens alle 5 Minuten neu. Änderungen wirken also nach bis zu 5 Minuten (GitHub Pages braucht selbst 1–2 Minuten).
