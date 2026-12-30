# Vision VR

**[Im Browser spielen](https://fabian-flechtmann.github.io/vision-vr/)**

Ein Remake von *Vision: The 5 Dimension Utopia* (ad games) für den Browser.
Es ist am Computer mit Maus und Tastatur spielbar. Unterstützung für VR-Brillen
ist grundsätzlich vorhanden, aber mangels Hardware noch nicht getestet.

## Voraussetzungen

Benötigt wird die DOS-Version von Vision als ZIP-Datei, also der Spielordner
mit `ROCKDATA.PC` darin gepackt. Das Spiel selbst ist hier nicht enthalten.
Die Amiga-Version funktioniert nicht.

Die ZIP-Datei wird im Browser entpackt und gespeichert, nichts davon
wird hochgeladen. Beim nächsten Mal geht es direkt los.

## Änderungen gegenüber dem Original

Einige Fehler des Originals sind behoben, und manches ist bewusst geändert:

- In den Optionen lassen sich einige frustrierende Elemente vereinfachen.
- Speichern geht jetzt auch während eines Gesprächs oder Jobs. Beim Laden wird
  das Level des Jobs neu gestartet.
- Mehrere Jobs bezahlen jetzt richtig.
- Einige vorher unerreichbare Job-Level lassen sich nun spielen.
- Gespräche die gar nicht oder zu früh endeten, machen jetzt mehr Sinn.
- Das Notizbuch wird mit jedem Spielstand gespeichert statt global.
- Rita erklärt den Kurierjob nun besser, misst die Zeit richtig und hat
  einen zusätzlichen Auftrag.
- Max hilft weiter, sobald 72 Stunden im Spiel vergangen sind ohne Fortschritt in der Story.
- Es gibt 45 Erfolge. Einige werden automatisch in der Story freigeschaltet, für
  andere muss man einen Job gut genug durch alle Level spielen oder bestimmte
  Bedingungen erfüllen.
- Man kann Jobs jetzt nach jedem Level ohne Nachteile unterbrechen, um zu schlafen
  oder zu essen.
- Eingetippte Passwörter werden auch mit Leerzeichen und in beliebiger Groß-/Kleinschreibung erkannt.

## Statistiken

Die Seite sendet anonyme Spielstatistiken, zum Beispiel Spielfortschritt,
Fehler und Framerate. Es gibt keine Cookies.

## Lizenz

Der Code des Remakes steht unter der MIT-Lizenz (`LICENSE.txt`), der
Quellcode liegt in `source/`. Verwendet werden three.js (MIT), die
Sound-Emulation Nuked OPL3 (LGPL 2.1), csg.js von Evan Wallace (MIT) und
die Schrift VT323 (OFL). Die Lizenztexte liegen in `licenses/` und
`vr/fonts/`. Vision gehört den Rechteinhabern, dieses Projekt hat nichts
mit ihnen zu tun.
