# Installation und Gerätewechsel – Linas Futterplan

Diese Anleitung beschreibt, wie Linas Futterplan auf einem neuen iPhone oder Mac eingerichtet wird und wie die Daten (Gewichtsverlauf, Maße, Einstellungen) mitkommen.

## Was wo gespeichert ist

| Was | Wo | Bei Gerätewechsel |
|---|---|---|
| Die App selbst (`index.html`, Icons, Offline-Funktion) | GitHub-Repository `joesa1958/linas-futterplan`, veröffentlicht über GitHub Pages | ✅ sicher, nichts zu tun |
| Rechenregeln: Tagesziel 385 kcal, Zielgewicht 8,2 kg, ±2 % je 100 g, Futtersorten und kcal-Werte | fest im Code (`index.html`) | ✅ sicher |
| Historische Gewichte 14.05.2023 – 23.07.2026 und die alten Maße | fest im Code, werden beim ersten Öffnen eingespielt | ✅ sicher |
| **Alles, was danach in der App eingegeben wurde:** neue Gewichte, nachgetragene/geänderte/gelöschte Einträge, neue Maße, gewähltes Nass- und Trockenfutter, Quetschi | **nur im Speicher des Browsers auf dem jeweiligen Gerät** (localStorage) | ⚠️ geht verloren, wenn es nicht über **Datensicherung** mitgenommen wird |

Wichtig auf dem iPhone: Die App auf dem **Home-Bildschirm** hat einen eigenen Speicher, getrennt von Safari. Daten, die in Safari eingegeben wurden, sieht die Home-Bildschirm-App nicht – und umgekehrt. Sicherung und Wiederherstellung deshalb immer **in der Home-Bildschirm-App** machen.

Es gibt keinen Server und keine automatische Synchronisation zwischen iPhone und Mac. Jedes Gerät hat seinen eigenen Datenstand.

## 1. Regelmäßig sichern (altes Gerät)

1. Linas Futterplan öffnen (auf dem iPhone über das Symbol auf dem Home-Bildschirm).
2. Nach unten zur Karte **Datensicherung** scrollen.
3. **💾 Sicherung speichern** tippen.
   - iPhone: Es öffnet sich das Teilen-Menü → **In „Dateien" sichern** → **iCloud Drive** wählen (z. B. einen Ordner „Lina") → **Sichern**.
   - Mac: Die Datei `Lina-Futterplan-Sicherung-JJJJ-MM-TT.json` landet im Ordner „Downloads". Am besten nach iCloud Drive verschieben.
4. Unter den Knöpfen steht danach „Letzte Sicherung: …". Ist die letzte Sicherung älter als 30 Tage, erinnert die App daran.

Empfehlung: nach jedem Wiegen oder Messen, mindestens aber einmal im Monat sichern – und **unbedingt direkt vor einem Gerätewechsel**.

## 2. Neues iPhone einrichten

1. In **Safari** die Adresse der App öffnen: <https://joesa1958.github.io/linas-futterplan/>
2. Teilen-Symbol (Quadrat mit Pfeil) → **Zum Home-Bildschirm** → **Hinzufügen**.
3. Die App **über das neue Symbol auf dem Home-Bildschirm** öffnen (nicht in Safari weiterarbeiten).
4. Zur Karte **Datensicherung** scrollen → **📂 Sicherung einlesen** → in iCloud Drive die neueste `Lina-Futterplan-Sicherung-….json` auswählen.
5. Die Rückfrage („… Gewichte, … Maß-Einträge … werden ersetzt") mit **OK** bestätigen. Die App lädt neu und zeigt den übernommenen Stand.
6. Prüfen: Gewichtsverlauf öffnen, letzter Eintrag und Futterauswahl stimmen?
7. Einmal mit Internet öffnen, danach funktioniert die App auch offline.

Hinweis: Wird ein iPhone aus einem iCloud-Backup oder per Schnellstart übertragen, kommen die Home-Bildschirm-App und ihre Daten oft mit – verlassen sollte man sich darauf aber nicht. Die eigene Sicherungsdatei ist der verlässliche Weg.

## 3. Neuen Mac einrichten

1. In Safari (oder Chrome) <https://joesa1958.github.io/linas-futterplan/> öffnen.
2. Optional als App ins Dock: Safari → Menü **Ablage → Zum Dock hinzufügen**.
3. **📂 Sicherung einlesen** → Sicherungsdatei aus iCloud Drive wählen → bestätigen.

## 4. Repository auf einem neuen Mac (nur für Änderungen an der App)

Zum reinen Benutzen ist das nicht nötig. Nur wer am Code arbeiten will:

```bash
git clone https://github.com/joesa1958/linas-futterplan.git
cd linas-futterplan
python3 -m http.server 8000   # dann http://localhost:8000 im Browser öffnen
```

Es gibt keinen Build-Schritt und keine Abhängigkeiten. Änderungen werden über Pull Requests auf `main` gebracht; GitHub Pages veröffentlicht `main` automatisch. Bei Änderungen an App-Dateien `VERSION` in `sw.js` erhöhen.

## 5. Was eine Sicherungsdatei enthält

Eine lesbare JSON-Datei mit:

- `einstellungen` – Nassfutter, Schalen/Dosen pro Tag, Trockenfutter (Fresh Duck oder Finest Duck), automatisch/manuell, Quetschi, aktuelles Gewicht
- `gewicht` – alle Gewichtseinträge `{ "d": "JJJJ-MM-TT", "w": kg }`
- `masse` – alle Maße `{ "d", "hals", "brust", "ruecken" }` in cm

Beim Einlesen werden die Daten auf dem Gerät vollständig durch den Inhalt der Datei ersetzt (nicht zusammengeführt).
