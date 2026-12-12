# Phase 3 – what changed

Unzip this **on top of** your existing `lld-handbook` folder and allow it to overwrite.
**No Phase 1 or Phase 2 lesson page was changed.**

## New files (27)

- `docs/essentials/` – error-handling.md, concurrency.md, testability.md
- `docs/interview/` – what-to-say.md, checklist.md, mistakes.md
- `docs/problems/` – 18 problems: parking-lot, lru-cache, tic-tac-toe, vending-machine, logger,
  elevator, splitwise, library, bookmyshow, atm, rate-limiter, notification-system,
  chess, ride-sharing, food-delivery, order-book, file-system, pub-sub

## Replaced files (5)

| File | What changed |
|---|---|
| `docs/essentials/index.md` | Was "Coming in Phase 3" placeholder → now "Enums & state machines" page |
| `docs/interview/index.md` | Placeholder → "The 6-step LLD framework" page |
| `docs/problems/index.md` | Placeholder → "LLD problems – overview" page |
| `docs/.vitepress/sidebar.json` | Only sections 7, 8, 9 changed (menu entries for new pages). Sections 0–6 are identical |
| `docs/start/roadmap.md` | Only the Phase 3 / Phase 4 status lines in the table |

## Nothing to delete this time.

## Then

```bash
npm run docs:dev
```
