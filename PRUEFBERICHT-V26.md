# V26 – Prüfbericht
20.12.2026 · Keine Produktivfreigabe.

- Ausgangsbasis: freigegebene V25, main-Commit 7235de24e7aebdde2949d5a9a6913e67f9ef5189. Sicherung: sicherung-v25-2026-12-20.
- Entwicklungsbranch: entwicklung-v26-reset. Fresh Duck, Finest Duck, Quetschi und Zusatzfutter: einheitliche Reset-Tasten (Beschriftung, Schrift, Farbe, Maße, Ausrichtung), nur im Erfassungsbereich. Quetschi-Reset ergänzt.
- ROMEO/MjAMjAM einschließlich Mengentaste 0, Eingabefeld-Nullwerte und Bereich „Noch übrig heute“ unverändert. Berechnungsformeln, Datenstruktur und Speicherschlüssel unverändert. Service Worker V26.
- 39/39 JavaScript-Prüfgruppen bestanden (simuliertes DOM, lokaler Speicher). Darunter 12 Einzelprüfungen der vier Reset-Tasten: ausschließlich zugehöriger Wert null, kcal neu berechnet, gespeichert. Außerdem 80/80 direkte Vergleiche der Restberechnung mit V25 ohne Zusatzwert exakt identisch.
- Service-Worker-Syntaxprüfung bestanden. Keine echte iOS-/Safari-Prüfung in dieser Umgebung möglich; Geräteprüfung vor Freigabe empfohlen.
- Reproduktion: git show 7235de24e7aebdde2949d5a9a6913e67f9ef5189:index.html > /tmp/lina-v25.html; BASELINE=/tmp/lina-v25.html node tests/zusatzfutter.test.cjs.

## Browserprüfung (Chrome, 375 × 812 px Testansicht)
- Programmcommit 809d49eb96def852bf70d8845052bac1b55d487e in schmaler mobiler Testansicht im Browser geöffnet. Visuelle Kontrolle: alle vier Tasten identisch und in einer Spalte, keine Überlagerung; ROMEO/MjAMjAM und Restansicht unverändert.
- Gemessene Werte bei allen vier: x=187 px, Breite 69,42 px, Höhe 40,45 px, Schrift 13 px, identische Farben, Rahmen und Radius. Eingabefelder zeigen weiterhin 0 als Platzhalter.
- Testdaten 20 g Fresh Duck, 10 g Finest Duck, 8 g Quetschi, 40 kcal Zusatz. Vier Resets nacheinander: ausschließlich das jeweilige Feld gelöscht; Rest-kcal 215 → 291 → 330 → 334 → 374. 4/4 Browserprüfungen bestanden.
- Dies ist eine Browserprüfung in iPhone-ähnlicher Breite, kein physischer iPhone-/Safari-Test. Letzter Gerätetest zur Abnahme empfohlen.
