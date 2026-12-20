# V26 – Prüfbericht
20.12.2026 · Keine Produktivfreigabe.

- Ausgangsbasis: freigegebene V25, main-Commit 7235de24e7aebdde2949d5a9a6913e67f9ef5189. Sicherung: sicherung-v25-2026-12-20.
- Entwicklungsbranch: entwicklung-v26-reset. Fresh Duck, Finest Duck, Quetschi und Zusatzfutter: einheitliche Reset-Tasten (Beschriftung, Schrift, Farbe, Maße, Ausrichtung), nur im Erfassungsbereich. Quetschi-Reset ergänzt.
- ROMEO/MjAMjAM einschließlich Mengentaste 0, Eingabefeld-Nullwerte und Bereich „Noch übrig heute“ unverändert. Berechnungsformeln, Datenstruktur und Speicherschlüssel unverändert. Service Worker V26.
- 39/39 JavaScript-Prüfgruppen bestanden (simuliertes DOM, lokaler Speicher). Darunter 12 Einzelprüfungen der vier Reset-Tasten: ausschließlich zugehöriger Wert null, kcal neu berechnet, gespeichert. Außerdem 80/80 direkte Vergleiche der Restberechnung mit V25 ohne Zusatzwert exakt identisch.
- Service-Worker-Syntaxprüfung bestanden. Keine echte iOS-/Safari-Prüfung in dieser Umgebung möglich; Geräteprüfung vor Freigabe empfohlen.
- Reproduktion: git show 7235de24e7aebdde2949d5a9a6913e67f9ef5189:index.html > /tmp/lina-v25.html; BASELINE=/tmp/lina-v25.html node tests/zusatzfutter.test.cjs.
