# Mein OS – Handy-Oberfläche als Browser-Vorschau

Eine Oberfläche, die wie ein Handy-Betriebssystem aussieht: Statusleiste, Uhr, App-Raster,
Musik-Widget, Dock und eine Einrichtung beim ersten Start. Kein Build, keine Installation, keine Kosten.

## Wichtig zur Einordnung

Das hier ist eine Weboberfläche. Sie läuft im Browser, startet kein Gerät und enthält keinen Kernel.
Ein System, das beim Einschalten eines Handys wirklich bootet, ist ein anderes Projekt: dafür braucht
man einen Bootloader, einen Kernel und Treiber für die jeweilige Hardware.

iOS von Apple ist ebenfalls kein Linux. Es basiert auf Darwin beziehungsweise XNU und läuft nur auf
Apple-Geräten. Linux auf einem Handy bedeutet Android oder Linux-Distributionen wie postmarketOS,
die auf dafür freigegebene Geräte aufsetzen.

## Dateien

```
index.html                Aufbau der Oberfläche
css/style.css             Aussehen
js/boot.js                Einrichtung beim ersten Start
js/homescreen.js          Uhr, App-Tipps, Einstellungen, App-Suche
js/sprachen.js            Sprachliste für die Einrichtung
js/dateien.js             erzeugte Dateiliste für die Dateiansicht
manifest.webmanifest      Angaben für die Installation auf dem Handy
tools/dateien-erzeugen.py erzeugt js/dateien.js neu
```

## Ansehen

- `index.html` doppelklicken, öffnet sich im Browser.
- In GitHub Codespaces: Rechtsklick auf `index.html` → „Open with Live Preview".
  Oder im Terminal `python3 -m http.server 8000` und den Port 8000 im Tab „Ports" öffnen.

## Einrichtung beim ersten Start

Beim ersten Aufruf erscheint die Einrichtung. Reihenfolge:

1. Begrüßung, mit Zugang zur Dateiansicht
2. Sprache – Auswahl ist Pflicht, ohne Auswahl geht es nicht weiter
3. Name – eingeben und weiter, oder mit „Später" überspringen
4. PIN – eingeben und weiter, oder mit „Später" überspringen

Danach startet der Startbildschirm. Wiederholen lässt sich die Einrichtung in den Einstellungen
über „Einrichtung erneut starten". Die Angaben liegen nur lokal im Browser.

Die PIN wird bewusst nicht gespeichert. Nur der Vermerk „gesetzt" bleibt. Ein Passwort oder eine PIN
im Browser-Speicher abzulegen wäre keine gute Idee.

## Etwas ändern

| Was | Wo |
|---|---|
| Hintergrundfarben | `css/style.css` ganz oben unter `:root` |
| Farbe eines App-Symbols | `css/style.css`, Klassen `.f-telefon`, `.f-kamera` und so weiter |
| Akzentfarbe | `css/style.css`, `--akzent` |
| Neue App im Raster | in `index.html` einen `<button class="app" data-app="…" data-name="…">`-Block kopieren |
| Neue Sprache | eine Zeile in `js/sprachen.js` ergänzen |
| Text beim Antippen | `js/homescreen.js`, Aufruf `zeigeHinweis(...)` |

Die Symbole sind SVG-Grafiken direkt im HTML. Telefon und Nachrichten stammen aus der
Icon-Bibliothek Lucide, Lizenz ISC, siehe `LIZENZEN.md`.

Nach dem Ändern einer Datei die Dateiliste neu erzeugen, damit die Dateiansicht aktuell bleibt:

```bash
python3 tools/dateien-erzeugen.py
```

## Aufs Handy bringen

1. Veröffentlichen, zum Beispiel über GitHub Pages: Repository → Settings → Pages → Branch `main`.
2. Die Adresse am Handy im Browser öffnen.
3. Menü → „Zum Startbildschirm hinzufügen". Danach startet die Oberfläche im Vollbild.

## Nächster Schritt

Wenn die Oberfläche sitzt, lässt sich derselbe Aufbau als echter Android-Launcher nachbauen.
Ein Launcher ist technisch nur eine App mit dem Home-Intent-Filter, die als Startbildschirm läuft.
