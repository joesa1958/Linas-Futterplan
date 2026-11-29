# Linas Futterplan

Mobile Futter-Rechner für Lina (iPhone-optimiert). Berechnet aus Nassfutter (ROMEO oder MjAMjAM), BELCANDO Trockenfutter (wahlweise Fresh Duck oder Finest Duck) und optionalem Quetschi die Mengen für morgens und abends – Tagesziel 388 kcal.

- Eine Datei (`index.html`), kein Login, keine Datenübertragung
- Einstellungen werden lokal im Browser gespeichert
- Veröffentlicht über GitHub Pages
- Funktioniert auch offline: Ein Service Worker (`sw.js`) speichert die App beim ersten Öffnen. Mit Netz wird immer die neueste Version geladen; ohne Netz die zuletzt gespeicherte. Bei Änderungen an Icons oder Manifest `VERSION` in `sw.js` erhöhen.
