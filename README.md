# Linas Futterplan

Mobile Futter-Rechner für Lina (iPhone-optimiert). Berechnet aus Nassfutter (ROMEO oder MjAMjAM), BELCANDO Trockenfutter (wahlweise Fresh Duck oder Finest Duck) und optionalem Quetschi die Mengen für morgens und abends – Tagesziel 385 kcal.

- Eine Datei (`index.html`), kein Login, keine Datenübertragung
- Einstellungen, Gewichtsverlauf und Maße werden nur lokal im Browser gespeichert. Über **Datensicherung** in der App lassen sie sich als Datei sichern und auf einem neuen Gerät wieder einlesen – siehe [INSTALLATION.md](INSTALLATION.md)
- Veröffentlicht über GitHub Pages
- Funktioniert auch offline: Ein Service Worker (`sw.js`) speichert die App beim ersten Öffnen. Mit Netz wird immer die neueste Version geladen; ohne Netz die zuletzt gespeicherte. Bei Änderungen an Icons oder Manifest `VERSION` in `sw.js` erhöhen.

## Wo liegt was?

| Was | Wo |
|---|---|
| Programm | dieses Repo – öffentlich, **enthält keine persönlichen Daten** |
| Repo | https://github.com/joesa1958/Linas-Futterplan |
| Webseite | https://joesa1958.github.io/Linas-Futterplan/ (GitHub Pages, Branch `main`, Ordner `/`) |
| Eingaben (Gewichte, Maße, Futterauswahl) | nur lokal im Browser bzw. in der Home-Bildschirm-App des jeweiligen Geräts |
| Sicherung | Datei `Lina-Futterplan-Sicherung-JJJJ-MM-TT.json` (in der App unter **Datensicherung**), am besten in iCloud Drive |
| Dropbox | wird nicht genutzt |

Einrichten auf einem neuen Gerät und Gerätewechsel: siehe [INSTALLATION.md](INSTALLATION.md).
