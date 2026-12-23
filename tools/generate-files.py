#!/usr/bin/env python3
"""
Builds js/files.js with every project file.

This lets the setup show all files in the browser without a server.
Run it once after changing a file:

    python3 tools/generate-files.py
"""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TARGET = ROOT / "js" / "files.js"

# These files are not included
EXCLUDE = {
    "js/files.js",              # the list itself
    "tools/generate-files.py",
}

EXTENSIONS = {
    ".html": "html",
    ".css": "css",
    ".js": "javascript",
    ".json": "json",
    ".webmanifest": "json",
    ".md": "markdown",
    ".py": "python",
    ".txt": "text",
}

# order in the list
FIRST = ["index.html", "css/style.css", "js/boot.js", "js/homescreen.js", "js/languages.js",
         "js/files.js", "manifest.webmanifest"]


def collect_files():
    files = {}

    for path in sorted(ROOT.rglob("*")):
        if not path.is_file():
            continue
        if any(part.startswith(".") for part in path.relative_to(ROOT).parts):
            continue

        relative = path.relative_to(ROOT).as_posix()
        if relative in EXCLUDE:
            continue
        if path.suffix.lower() not in EXTENSIONS:
            continue

        text = path.read_text(encoding="utf-8", errors="replace")
        files[relative] = {
            "language": EXTENSIONS[path.suffix.lower()],
            "size": len(text.encode("utf-8")),
            "content": text,
        }

    # wanted order first, the rest alphabetically
    ordered = {}
    for name in FIRST:
        if name in files:
            ordered[name] = files.pop(name)
    ordered.update(sorted(files.items()))

    return ordered


def main():
    files = collect_files()
    text = "window.FILES = " + json.dumps(files, ensure_ascii=False, indent=1) + ";\n"
    TARGET.write_text(text, encoding="utf-8")
    print(f"wrote {len(files)} files to {TARGET.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
