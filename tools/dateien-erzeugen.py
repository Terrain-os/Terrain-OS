#!/usr/bin/env python3
"""
Erzeugt js/dateien.js mit allen Projektdateien.

Damit kann die Einrichtung im Browser alle Dateien anzeigen, ohne einen Server
zu brauchen. Nach dem Ändern einer Datei einmal ausführen:

    python3 tools/dateien-erzeugen.py
"""

import json
from pathlib import Path

WURZEL = Path(__file__).resolve().parent.parent
ZIEL = WURZEL / "js" / "dateien.js"

# Diese Dateien werden nicht mit aufgenommen
AUSSCHLIESSEN = {
    "js/dateien.js",          # die Liste selbst
    "tools/dateien-erzeugen.py",
}

ENDUNGEN = {
    ".html": "html",
    ".css": "css",
    ".js": "javascript",
    ".json": "json",
    ".webmanifest": "json",
    ".md": "markdown",
    ".py": "python",
    ".txt": "text",
}

# Reihenfolge in der Anzeige
VORNE = ["index.html", "css/style.css", "js/boot.js", "js/homescreen.js", "js/sprachen.js",
         "js/dateien.js", "manifest.webmanifest"]


def sammle_dateien():
    dateien = {}

    for pfad in sorted(WURZEL.rglob("*")):
        if not pfad.is_file():
            continue
        if any(teil.startswith(".") for teil in pfad.relative_to(WURZEL).parts):
            continue

        relativ = pfad.relative_to(WURZEL).as_posix()
        if relativ in AUSSCHLIESSEN:
            continue
        if pfad.suffix.lower() not in ENDUNGEN:
            continue

        inhalt = pfad.read_text(encoding="utf-8", errors="replace")
        dateien[relativ] = {
            "sprache": ENDUNGEN[pfad.suffix.lower()],
            "groesse": len(inhalt.encode("utf-8")),
            "inhalt": inhalt,
        }

    # gewünschte Reihenfolge, Rest alphabetisch
    sortiert = {}
    for name in VORNE:
        if name in dateien:
            sortiert[name] = dateien.pop(name)
    sortiert.update(sorted(dateien.items()))

    return sortiert


def main():
    dateien = sammle_dateien()
    inhalt = "window.DATEIEN = " + json.dumps(dateien, ensure_ascii=False, indent=1) + ";\n"
    ZIEL.write_text(inhalt, encoding="utf-8")
    print(f"{len(dateien)} Dateien in {ZIEL.relative_to(WURZEL)} geschrieben")


if __name__ == "__main__":
    main()
