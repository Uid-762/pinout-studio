<div align="center">
  <h1>Pinout Studio</h1>
  <p><strong>Make printable pinout cards, not datasheet screenshots.</strong></p>
  <p>A tiny, browser-based design tool for hardware people.</p>
  <p>
    <a href="https://github.com/Uid-762/pinout-studio/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/Uid-762/pinout-studio/actions/workflows/ci.yml/badge.svg"></a>
    <img alt="No build step" src="https://img.shields.io/badge/build-none-f05a28">
    <img alt="No dependencies" src="https://img.shields.io/badge/dependencies-0-2e5bff">
    <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-151713"></a>
  </p>
  <p><a href="https://Uid-762.github.io/pinout-studio/">Live demo</a> · <a href="README.zh-CN.md">中文说明</a> · <a href="#quick-start">Quick start</a></p>
</div>

![Pinout Studio editing a Raspberry Pi Pico card](assets/screenshot-pico.png)

## The problem

Pinouts get shared as cropped datasheet images, whiteboard photos, and
spreadsheet screenshots. They are hard to read, impossible to version, and
usually missing the one note that matters: *pin 1 is ground, do not reverse it.*

A pinout card should be a small, versioned artifact you can print, attach to a
workshop bench, or drop into a README. It should export as vector, not a PNG
crop. And it should take five minutes, not an hour in a drawing tool.

**Pinout Studio** is that tool. It runs entirely in the browser:

- live SVG preview while you type
- dual-column, single-column, odd/even, and bottom-up numbering
- color-coded signal families
- A4 / A5 / A3 landscape cards
- Paper, Blueprint, and Terminal themes
- SVG, 2× PNG, JSON, print, and share-link export
- editable presets for common connectors
- no build step, no framework, no telemetry, no account

## Quick start

From a clone:

```bash
python -m http.server 8080
```

Open <http://localhost:8080>. For most browsers you can also open `index.html`
directly; a local server avoids file:// clipboard and storage restrictions.

The presets are also available from the URL:

```text
http://localhost:8080/?preset=pico
http://localhost:8080/?preset=usb-c-16p
http://localhost:8080/?preset=swd-10
http://localhost:8080/?preset=qwiic
```

![Pinout Studio editing a Qwiic / STEMMA QT card](assets/screenshot-qwiic.png)

## What makes it useful

### Pin split matters

Not every connector is numbered left-to-right. A 2×5 debug header is odd/even;
a Pico header is 1–20 down one side and 21–40 down the other. Pinout Studio
supports both, plus bottom-up right-column numbering for DIP-style layouts.

### The card is the data

Every field in the editor is part of the JSON model. Save it, commit it next to
the schematic, diff it in a pull request, or generate it from a build script.
The share link contains the whole card in the URL hash and never touches a
server.

### Print is a first-class export

The SVG is the source of truth. The print stylesheet removes the editor and
leaves a clean landscape card for PDF export. PNG is rendered at 2× for
slides, chat, and documentation.

## JSON model

```json
{
  "title": "Battery Monitor",
  "subtitle": "JST-SH 4-pin / I²C / 3.3 V",
  "revision": "B",
  "notes": "Pin 1 is ground. Verify cable orientation.",
  "theme": "paper",
  "size": "a4",
  "layout": "single",
  "splitMode": "half",
  "rightOrder": "top-down",
  "showGrid": true,
  "showLegend": true,
  "pins": [
    { "number": "1", "label": "GND", "type": "ground", "note": "Ground" },
    { "number": "2", "label": "3V3", "type": "power", "note": "3.3 V supply" },
    { "number": "3", "label": "SDA", "type": "i2c", "note": "I²C data" },
    { "number": "4", "label": "SCL", "type": "i2c", "note": "I²C clock" }
  ]
}
```

Accepted pin types: `power`, `ground`, `gpio`, `analog`, `i2c`, `spi`, `uart`,
`usb`, `control`, `nc`, `special`.

| Field | Values |
|---|---|
| `theme` | `paper`, `blueprint`, `terminal` |
| `size` | `a4`, `a5`, `a3` |
| `layout` | `auto`, `dual`, `single` |
| `splitMode` | `half`, `odd-even` |
| `rightOrder` | `bottom-up`, `top-down` |

Import JSON from the editor, or paste a share link. The app normalizes missing
fields and warns about duplicate pin numbers or unlabeled pins.

## Presets included

| Preset | Why it is here |
|---|---|
| USB-C 16-pin | Common, easy to get wrong, needs CC notes |
| Raspberry Pi Pico | 40-pin, multi-function, bottom-up right side |
| ARM 10-pin SWD | Odd/even 2×5 debug header |
| Qwiic / STEMMA QT | 4-pin single-column I²C example |

The presets are starting points, not datasheet replacements. Always verify the
exact board revision.

## Development

```bash
npm test
python -m http.server 8080
```

No dependencies. `src/core.js` contains the normalized model, layout rules, and
SVG renderer. `src/app.js` is the browser UI. `src/presets.js` is the preset
library. Tests run with Node's built-in test runner.

To deploy on GitHub Pages, enable Pages with “GitHub Actions” as the source. The
included workflow publishes the repository root.

## Privacy and accuracy

- Everything runs locally in your browser.
- Share links use the URL hash; the data is never uploaded.
- There is no analytics, account, backend, or API key.
- A beautiful card can still be wrong. Verify pin 1, voltage, and connector
  orientation against the exact datasheet before wiring anything.

## Contributing

The most useful contribution is a *correct* preset with a source link and a
clear note about the trap. Add a test that catches a wrong pin split or a
missing pin. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. The included preset data is provided as-is; see the accuracy note above.

