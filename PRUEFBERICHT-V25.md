# Linas Futterplan – V25, Prüfbericht
20.12.2026 · Entwicklungsstand, nicht produktiv freigegeben.

## Ausgangsbasis und Sicherung
- Repository joesa1958/Linas-Futterplan; laut README GitHub Pages aus main (/).
- Produktiver Ausgangscommit 7d04fa89591d3f8dec4bba97800df7ab254102f9, Service Worker V24.
- Alle neun Originaldateien per GitHub gelesen und lokale Git-Blob-SHAs gegen GitHub abgeglichen: 9/9 identisch.
- Sicherungsbranch: sicherung-v24-2026-12-20; Entwicklungsbranch: entwicklung-v25-zusatzfutter. Keine Änderung an main.
- Die produktiven Gerätedaten wurden nicht geöffnet, geändert oder exportiert.

## Umsetzung
Unter „Heute schon gefressen“: zusätzliches Futter als Summe der heute zusätzlich gefütterten ganzen kcal (0–9999), mit Null-Taste und Validierung. Die bisherigen Futtersorten bleiben unverändert. Zusatzwert wird im bestehenden Tagesdatensatz als extraKcal gespeichert und einmalig auf das Gefressene angerechnet; die bestehende Restberechnung inklusive Gramm-Abrundung bleibt erhalten. Alte Datensätze ohne Feld zählen als null. Tageswechsel, lokaler Speicher und JSON-Sicherung nutzen die vorhandene Infrastruktur. Keine neue Datenübertragung; keine Änderung an Tagesziel, Gewicht, Maße oder Speicherschlüsseln. Service Worker auf V25 gesetzt.

## Ausgeführte Prüfungen
- Node.js 24: Original-App-JavaScript in VM mit simuliertem DOM, lokalem Speicher und Datumswechsel; 27/27 Prüfgruppen bestanden.
- Darin zusätzlich 80 Referenzvergleiche der vollständigen Restberechnung gegen V24 ohne Zusatzwert (Gewichte, Nassfutter, Trockenfutter, Portionsgrößen): 80/80 exakt identisch.
- Positiv: 75 kcal zusätzlich, Korrektur ohne Doppelzählung, Mischfütterung, Rest nicht über Tagesziel, Null-Taste, leere Eingabe.
- Negativ: negative Werte, Dezimalwerte, Text, Exponentialnotation, zu große Werte und Infinity werden abgewiesen.
- Bestand: Neuladen, alte Sicherung, neue Sicherung mit Export/Import, Tageswechsel, historische Daten und konsolidierte Altformate erfolgreich in der Simulation.
- JavaScript-Syntax: App durch VM ausgeführt; Service Worker per node --check geprüft.
- Browser-Testskript erstellt (Playwright); lokale Ausführung blockiert, da Chromium-Binärdatei fehlt. Kein automatisierter echter Browser-, Service-Worker-Offline- oder iOS-Gerätetest als bestanden gewertet.

## Zusätzliche manuelle Browserprüfung
- Tatsächliche Test-URL des Programmcommits e33d99b1ec4f4ec364d94787e81c1ffb6b25d805 im Cloud-Chrome geöffnet; App und neues Feld sichtbar.
- 75 kcal eingetragen: Anzeige 75 kcal gefressen, Rest von 374 auf 300 kcal und Trockenfutter von 68 auf 48 g reduziert (Rundung auf volle Gramm).
- Neuladen: 75 kcal und reduzierte Restmenge erhalten.
- Null-Taste: Zusatz gelöscht und ursprüngliche Restmenge wiederhergestellt.
- 4/4 manuelle Smoke-Prüfungen bestanden; iOS/Safari und Offline-Service-Worker bleiben offen.
- GitHub-Vergleich: nur index.html, sw.js und Prüfdateien geändert; main und Sicherungsbranch stehen weiterhin auf V24. Testdaten wurden ausschließlich auf der separaten Preview-Domain erfasst.

## Reproduktion
`git show 7d04fa89591d3f8dec4bba97800df7ab254102f9:index.html > /tmp/lina-v24.html`
`BASELINE=/tmp/lina-v24.html node tests/zusatzfutter.test.cjs`
Für echten Browser: im Repository `python -m http.server 8765`, dann in zweitem Terminal bei installiertem Playwright/Chromium `BASE_URL=http://127.0.0.1:8765/ python tests/test_zusatzfutter.py` (CHROMIUM_PATH bei Bedarf).

## Abnahme
Empfehlung: Vor Produktivfreigabe auf iPhone/Safari die Testversion mit fiktiven Daten öffnen, zusätzlichen Tageswert eingeben, ändern, auf null setzen und nach Neuladen kontrollieren. Außerdem Offline-Funktion prüfen. Nicht als neue Home-Bildschirm-App installieren; produktive App nicht verändern. Eine Test-URL auf anderer Domain hat einen separaten Speicher. Vor späterer Produktivsetzung eine aktuelle Datensicherung auf dem iPhone erstellen. Die Veröffentlichung bleibt der Projektleitung vorbehalten.
