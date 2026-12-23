# Terrain-OS – phone interface as a browser preview

An interface that looks like a phone operating system: status bar, clock, app grid,
music widget, dock and a setup on first start. No build step, nothing to install, free.

## What this is, and what it is not

This is a web interface. It runs in a browser, does not boot a device and contains no kernel.
A system that really starts when a phone is switched on is a different project: it needs a
bootloader, a kernel and drivers for the specific hardware.

iOS by Apple is not Linux either. It is based on Darwin and XNU and runs only on Apple devices.
Linux on a phone means Android, or distributions such as postmarketOS running on devices that
support them.

## Files

```
index.html                structure of the interface
css/style.css             appearance
js/boot.js                setup on first start
js/homescreen.js          clock, app taps, settings, app search
js/languages.js           language list for the setup
js/files.js               generated file list for the file view
manifest.webmanifest      details for installing on a phone
tools/generate-files.py   rebuilds js/files.js
```

## Looking at it

- Double-click `index.html`, it opens in the browser.
- In GitHub Codespaces: right-click `index.html` → "Open with Live Preview".
  Or run `python3 -m http.server 8000` in the terminal and open port 8000 in the "Ports" tab.

## Setup on first start

On the first visit the setup appears. The order is:

1. Welcome, with access to the file view
2. Language – a selection is required, you cannot continue without one
3. Name – enter one and continue, or skip with "Later"
4. PIN – enter one and continue, or skip with "Later"

Afterwards the home screen appears. You can repeat the setup in Settings with
"Run setup again". The values are stored only locally in the browser.

The PIN is deliberately not stored. Only the note "set" remains. Keeping a password or a PIN
in browser storage would not be a good idea.

## Changing things

| What | Where |
|---|---|
| Background colours | `css/style.css`, at the top under `:root` |
| Colour of an app icon | `css/style.css`, classes `.f-phone`, `.f-camera` and so on |
| Accent colour | `css/style.css`, `--accent` |
| New app in the grid | copy a `<button class="app" data-app="…" data-name="…">` block in `index.html` |
| New language | add a line to `js/languages.js` |
| Text on tap | `js/homescreen.js`, the call `showToast(...)` |

The icons are SVG graphics directly in the HTML. Phone and Messages come from the Lucide
icon library, ISC licence, see `LICENSES.md`.

After changing a file, rebuild the file list so the file view stays current:

```bash
python3 tools/generate-files.py
```

## Putting it on a phone

1. Publish it, for example with GitHub Pages: repository → Settings → Pages → branch `main`.
2. Open the address in the browser on the phone.
3. Menu → "Add to Home Screen". The interface then starts full screen.

## Next step

Once the interface is in place, the same structure can be rebuilt as a real Android launcher.
A launcher is technically just an app with a home intent filter that runs as the home screen.
