# Autocomplete / typeahead

<p class="lead">Debounce · stale response handling · cache · combobox a11y</p>

::: tip Pehle khud try karo
Component ka **props API** aur **state** paper par likho, phir neeche se milao.
:::

## Problem

Search box jisme type karte hi suggestions aayein (jaise Google/Flipkart). API calls kam hon, purane responses naye results ko overwrite na karein, keyboard se select ho sake.

## Step 1 – Requirements

**Functional:**

- Type → suggestions (API)
- Debounce (300 ms)
- Min 2 characters
- Cache results per query
- Keyboard: ↑ ↓ Enter Esc
- Loading / empty / error states
- Highlight matching text

**Non-functional (frontend interviews mein yahi farak padta hai):**

- Out-of-order responses handle (race)
- Combobox ARIA pattern
- Mobile friendly, fast

## Step 2 – Component API (props)

| Prop | Type | Kyun |
|---|---|---|
| `fetchSuggestions` | `(q: string, signal: AbortSignal) => Promise<string[]>` | Data source inject – testable (DIP) |
| `onSelect` | `(item: string) => void` | Parent decide kare kya karna hai |
| `debounceMs` | `number` | Default 300 |
| `minChars` | `number` | Default 2 |

## Step 3 – State model

| State | Note |
|---|---|
| `query` | input value |
| `items` | current suggestions |
| `status` | `idle` \| `loading` \| `success` \| `error` |
| `activeIndex` | keyboard highlighted item (−1 = none) |
| `open` | listbox visible? |

Cache aur in-flight request **controller ke andar** (UI state nahi).

## Step 4 – Architecture

```mermaid
sequenceDiagram
  participant U as User
  participant C as Controller
  participant API
  U->>C: type "re"
  U->>C: type "rea" (within 300ms)
  Note over C: debounce – only "rea" is sent
  C->>API: fetch("rea")
  U->>C: type "reac"
  C->>API: abort "rea", fetch("reac")
  API-->>C: results("reac")
  C-->>U: show results
```

## Step 5 – Core logic (framework-agnostic TypeScript)

Logic ko UI se alag rakho – test karna aasaan, aur React/Vue/Angular kahin bhi use ho sakta hai.

```ts
type Status = "idle" | "loading" | "success" | "error";
export interface AcState { query: string; items: string[]; status: Status; activeIndex: number; }
type Fetcher = (q: string, signal: AbortSignal) => Promise<string[]>;

export class AutocompleteController {
  state: AcState = { query: "", items: [], status: "idle", activeIndex: -1 };
  private timer: ReturnType<typeof setTimeout> | undefined;
  private inflight: AbortController | null = null;
  private cache = new Map<string, string[]>();
  private listeners = new Set<(s: AcState) => void>();

  constructor(private fetcher: Fetcher, private debounceMs = 300, private minChars = 2) {}

  subscribe(fn: (s: AcState) => void) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  private set(p: Partial<AcState>) { this.state = { ...this.state, ...p }; this.listeners.forEach(l => l(this.state)); }

  type(q: string) {
    this.set({ query: q, activeIndex: -1 });
    clearTimeout(this.timer);
    if (q.trim().length < this.minChars) { this.inflight?.abort(); return this.set({ items: [], status: "idle" }); }
    const cached = this.cache.get(q);
    if (cached) return this.set({ items: cached, status: "success" });
    this.timer = setTimeout(() => this.search(q), this.debounceMs);
  }

  private async search(q: string) {
    this.inflight?.abort();                              // cancel stale request
    const ctrl = (this.inflight = new AbortController());
    this.set({ status: "loading" });
    try {
      const items = await this.fetcher(q, ctrl.signal);
      if (ctrl.signal.aborted || q !== this.state.query) return;   // stale → ignore
      this.cache.set(q, items);
      this.set({ items, status: "success" });
    } catch (e) {
      if (!ctrl.signal.aborted) this.set({ status: "error" });
    }
  }

  key(k: "ArrowDown" | "ArrowUp" | "Enter" | "Escape"): string | undefined {
    const { items, activeIndex } = this.state;
    if (k === "ArrowDown") this.set({ activeIndex: Math.min(items.length - 1, activeIndex + 1) });
    if (k === "ArrowUp") this.set({ activeIndex: Math.max(-1, activeIndex - 1) });
    if (k === "Escape") this.set({ items: [], activeIndex: -1, status: "idle" });
    if (k === "Enter" && activeIndex >= 0) return items[activeIndex];
    return undefined;
  }
}

// ---------------- demo with a fake API (slow for short queries) ----------------
const DATA = ["react", "redux", "remix", "rest api", "regex", "recoil"];
let calls = 0;
const fakeApi: Fetcher = (q, signal) => new Promise((resolve, reject) => {
  calls++;
  const t = setTimeout(() => resolve(DATA.filter(d => d.startsWith(q))), q.length < 4 ? 80 : 10);
  signal.addEventListener("abort", () => { clearTimeout(t); reject(new Error("aborted")); });
});

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
(async () => {
  const ac = new AutocompleteController(fakeApi, 30);
  ac.type("r"); ac.type("re"); ac.type("rea");          // fast typing → debounced
  await sleep(40);                                       // "rea" request started (slow, 80ms)
  ac.type("redu");                                       // new query while "rea" in flight
  await sleep(60);
  console.log(ac.state.query, ac.state.items, ac.state.status);   // redu [ 'redux' ] success
  console.log("API calls:", calls);                      // API calls: 2   (not 4)
  ac.type("re"); ac.type("redu");                        // cached now
  console.log(ac.state.items, "calls still", calls);     // [ 'redux' ] calls still 2
  ac.key("ArrowDown");
  console.log(ac.key("Enter"));                          // redux
})();
```

## Step 6 – React layer

```tsx
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";

interface AcState { query: string; items: string[]; status: "idle" | "loading" | "success" | "error"; activeIndex: number; }
declare class AutocompleteController {                     // from core above
  constructor(fetcher: (q: string, s: AbortSignal) => Promise<string[]>, debounceMs?: number, minChars?: number);
  state: AcState;
  subscribe(fn: (s: AcState) => void): () => boolean;
  type(q: string): void;
  key(k: "ArrowDown" | "ArrowUp" | "Enter" | "Escape"): string | undefined;
}

export function Autocomplete({ fetchSuggestions, onSelect }: {
  fetchSuggestions: (q: string, s: AbortSignal) => Promise<string[]>; onSelect: (v: string) => void;
}) {
  const ctrl = useMemo(() => new AutocompleteController(fetchSuggestions), [fetchSuggestions]);
  const state = useSyncExternalStore(fn => { const off = ctrl.subscribe(fn); return () => { off(); }; }, () => ctrl.state);
  const [listId] = useState(() => `ac-${Math.random().toString(36).slice(2)}`);
  const open = state.items.length > 0;

  useEffect(() => () => { ctrl.key("Escape"); }, [ctrl]);   // close on unmount

  return (
    <div className="ac">
      <input
        role="combobox" aria-expanded={open} aria-controls={listId} aria-autocomplete="list"
        aria-activedescendant={state.activeIndex >= 0 ? `${listId}-${state.activeIndex}` : undefined}
        value={state.query} onChange={e => ctrl.type(e.target.value)}
        onKeyDown={e => {
          if (["ArrowDown", "ArrowUp", "Enter", "Escape"].includes(e.key)) {
            e.preventDefault();
            const picked = ctrl.key(e.key as "ArrowDown");
            if (picked) { onSelect(picked); ctrl.key("Escape"); }
          }
        }}
      />
      {state.status === "loading" && <span aria-live="polite">Loading…</span>}
      {state.status === "error" && <span role="alert">Couldn't load suggestions</span>}
      {open && (
        <ul role="listbox" id={listId}>
          {state.items.map((item, i) => (
            <li key={item} id={`${listId}-${i}`} role="option" aria-selected={i === state.activeIndex}
                onMouseDown={() => { onSelect(item); ctrl.key("Escape"); }}>
              <b>{item.slice(0, state.query.length)}</b>{item.slice(state.query.length)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

`onMouseDown` (onClick nahi) – kyunki click se pehle input ka blur hota hai aur list band ho sakti hai.

## Accessibility checklist

- [ ] Input `role=combobox`, `aria-expanded`, `aria-controls`, `aria-activedescendant`
- [ ] List `role=listbox`, items `role=option` + `aria-selected`
- [ ] Loading `aria-live=polite`, error `role=alert`
- [ ] Esc closes, focus input par hi rahe
- [ ] Highlight sirf visual – screen reader ko pura text mile

## Performance

- Debounce: har keystroke par API call nahi
- AbortController: purani request cancel (network + race bug dono)
- Cache (LRU with size limit in real apps)
- Results list chhoti (top 10); badi ho toh virtualize

## Follow-up questions

::: details Debounce vs throttle?
Debounce: typing rukne ke baad ek call. Throttle: har X ms mein max ek call (scroll/resize ke liye).
:::

::: details Race condition bina AbortController?
Har request ke saath id/sequence; response aaye toh check `id === latestId`, warna ignore.
:::

::: details Server side?
Prefix index (trie), top-K by popularity, CDN cache for popular prefixes.
:::

## Silly doubts (koi sawaal chhota nahi hota)

::: details useSyncExternalStore kyun?
Bahar ke store (controller) ko React se safely jodne ka official hook – tearing bugs nahi.
:::

::: details Kya har letter par cache badhega?
Haan – real app mein LRU (Problems → LRU Cache) se size limit rakho.
:::

::: details minChars 2 kyun?
1 letter ke results bahut zyada aur bekaar – server load bachta hai.
:::
