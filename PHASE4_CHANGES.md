# Phase 4 – what changed

Unzip this **on top of** your existing `lld-handbook` folder and allow it to overwrite.
**No Phase 1–3 lesson page was changed.**

## After unzipping – run once

```bash
npm install          # 2 small new dev tools: playwright-core, pdf-lib (used only by `npm run pdfs`)
npm run docs:dev
```

## New files (21)

- `docs/frontend/` – component-library.md, form-builder.md, autocomplete.md, infinite-scroll.md, undo-redo.md, modal-manager.md
- `docs/revision/flowcharts.md` – all diagrams on one page (auto-generated)
- `docs/revision/pdfs.md` – download links
- `docs/public/pdfs/` – 11 large-print PDFs, one per section (740 pages total)
- `scripts/revision.mjs` – builds the Doubts bank + All flowcharts pages from your notes
- `scripts/pdfs.mjs` – regenerates the PDFs (`npm run pdfs`)

## Replaced files (9)

| File | What changed |
|---|---|
| `docs/frontend/index.md` | Placeholder → "Frontend LLD – how it's different" page |
| `docs/doubts/index.md` | Placeholder → all 263 silly doubts (auto-generated) |
| `docs/revision/index.md` | Placeholder → Cheat sheet page |
| `docs/.vitepress/sidebar.json` | Only sections 10, 11, 12 changed. Sections 0–9 identical |
| `docs/start/roadmap.md` | Only the Phase 4 status line |
| `package.json` | New scripts: `revision`, `pdfs`; `docs:dev` / `docs:build` now run `revision` first; 2 new devDependencies |
| `package-lock.json` | Updated for the 2 new devDependencies |
| `README.md` | Commands table (2 new rows), folder tree (no more "Phase X" labels), one paragraph on auto-generated pages |

## Good to know

- **Doubts bank** and **All flowcharts** rebuild automatically every time you run `npm run docs:dev` or `docs:build`.
  Add a doubt to any page (under `## Silly doubts …` as a `::: details` block) and it appears there too.
- PDFs do **not** rebuild automatically. After big edits: `npm run docs:build && npm run pdfs` (needs Google Chrome installed).
