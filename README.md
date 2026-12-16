# Tiefer – Webseite und Spiel

Browserspiel „Tiefer“ mit Projektseite, zweisprachig DE/EN (das Spiel selbst ist deutsch). Keine Build-Kette, keine externen Anfragen.

- `index.html` + `detail-base.css`: Projektseite im Stil der übrigen Luport-Games-Seiten; Abschnitt 01 ist die spielbare Demo.
- `game/index.html`: das Spiel (Canvas, Web Audio, alles in einer Datei). Fisch, Stufe, Ton und Rekorde liegen nur im `localStorage` des Browsers (`tiefer.*`).
- Sprache: `?lang=de` oder `?lang=en`, sonst gespeicherte Wahl oder Browsersprache. Eingebettet folgt die Seite der Sprache der Startseite.
- Direkt aufgerufen öffnet sich die Seite im Viewer von https://games.luport.de/ (`/#tiefer`).
- Vorgesehen als GitHub Project Page unter https://games.luport.de/tiefer/ (relative Pfade, keine CNAME-Datei).
- Test: `node --test tests/*.test.mjs`

Adresse / URL: https://games.luport.de/tiefer/

Impressum und Datenschutz: https://games.luport.de/impressum/, https://games.luport.de/privacy/

© Luport. Alle Rechte vorbehalten. Der Code und die Inhalte dieses Repos sind öffentlich einsehbar, aber nicht frei lizenziert.
© Luport. All rights reserved. The code and content of this repo are publicly viewable but not freely licensed.
