# Portfolio design and build

The six project directories are independently usable. This folder keeps their shared presentation source together. All included pages render from local resources. Publishing is a separate step.

## Rebuild the presentation

Clone the six case repositories into the root of this repository as shown in the [portfolio README](../README.md). From this root, use Python 3.12 with pandas 2.2.3 installed.

```sh
python design/build_portfolio.py
```

The build rewrites the standalone templates, regenerates the synthetic monitoring example and figures for A01, renders the five other studies from their included tables, and bundles three interactive collections. Each collection reads the same payload as its individual reports. To recalculate source tables, follow the corresponding study README first.

- `shell.html`, `style.css` and `common.js` define the layout, controls, tables and CSV export.
- `blockbuddy.css` applies a dark theme only to the BlockBuddy case and its entry in each collection. The cover uses the original blue tile from the project’s thesis defence. The source PNG, `blockbuddy.png`, is embedded unchanged. The original transparent UPF-BSM logo uses a white CSS treatment and a subtle perspective transform against the dark header.
- `art.js` draws the other five conceptual illustrations in SVG. Quantitative results appear in the labelled charts and tables.
- `index.js` contains the short findings on the cover. Recheck them when the underlying results change.
- `cases/` contains the three analysis views for each study.
- `upf-bsm.png` is the supplied transparent 1200 × 324 logo, stored without pixel changes. The school mark remains the property of its owner.
- `fonts/` contains subsets of Inter, Fraunces and DM Mono with their licence notices. These notices are also embedded in the HTML.

## Project identifiers

Public labels A01–A06 appear on the covers, in the navigation and in exported CSV names. The original source keys and numeric URL fragments remain valid for existing bookmarks. Both `#A03` and `#06` open BlockBuddy in the full collection.

## Refresh previews

The included previews are browser captures. To reproduce them locally, install the optional Playwright package and Chromium.

```sh
python -m pip install playwright
python -m playwright install chromium
python design/previews.py
```

The optional CHROMIUM_PATH environment variable can point to an existing executable. The screenshots use offline mode.
