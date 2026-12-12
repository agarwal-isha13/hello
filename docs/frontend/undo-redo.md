# Undo / redo

<p class="lead">History stacks · snapshot vs command · immutable state</p>

::: tip Pehle khud try karo
Component ka **props API** aur **state** paper par likho, phir neeche se milao.
:::

## Problem

Drawing board / text editor / form ke liye undo-redo banao. Ctrl+Z / Ctrl+Shift+Z, history limit, aur fast typing ko ek step mein group karna.

## Step 1 – Requirements

**Functional:**

- undo / redo
- Naya change → redo history clear
- History limit (e.g. 100 steps)
- Rapid changes group (typing burst = 1 undo step)
- canUndo / canRedo for buttons

**Non-functional (frontend interviews mein yahi farak padta hai):**

- Memory efficient
- Keyboard shortcuts
- Works with immutable state (React)

## Step 2 – Component API (props)

| Prop | Type | Kyun |
|---|---|---|
| `initial` | `T` | Starting state |
| `limit` | `number` | Max history steps |
| `groupMs` | `number` | Is time ke andar ke changes ek step |

## Step 3 – State model

```
past:    [s0, s1, s2]      ← undo yahan se lega
present: s3
future:  [s4]              ← redo yahan se lega (naya change aaya toh khaali)
```

**Snapshot approach:** poori state ki copy (immutable state ke saath structural sharing ki wajah se sasti).
**Command approach:** har action ka `do/undo` (Patterns → Command) – badi state (images, docs) ke liye.

## Step 4 – Architecture

```mermaid
flowchart LR
  P["past stack"] -->|undo| PR["present"]
  PR -->|undo pushes present| F["future stack"]
  F -->|redo| PR
  N["new change"] --> PR
  N -.->|clears| F
```

## Step 5 – Core logic (framework-agnostic TypeScript)

Logic ko UI se alag rakho – test karna aasaan, aur React/Vue/Angular kahin bhi use ho sakta hai.

```ts
export class History<T> {
  private past: T[] = [];
  private future: T[] = [];
  private lastAt = -Infinity;

  constructor(public present: T, private limit = 100, private groupMs = 0, private now = () => Date.now()) {}

  set(next: T) {
    if (Object.is(next, this.present)) return;
    const t = this.now();
    const grouped = t - this.lastAt < this.groupMs;     // same burst → replace, don't push
    if (!grouped) {
      this.past.push(this.present);
      if (this.past.length > this.limit) this.past.shift();
    }
    this.present = next;
    this.future = [];                                   // new branch
    this.lastAt = t;
  }

  undo() {
    const prev = this.past.pop();
    if (prev === undefined) return;
    this.future.push(this.present);
    this.present = prev;
    this.lastAt = -Infinity;                            // next edit starts a new group
  }

  redo() {
    const next = this.future.pop();
    if (next === undefined) return;
    this.past.push(this.present);
    this.present = next;
    this.lastAt = -Infinity;
  }

  get canUndo() { return this.past.length > 0; }
  get canRedo() { return this.future.length > 0; }
}

// ---------------- demo: shapes on a canvas (immutable updates) ----------------
type Shape = { id: number; x: number };
let clock = 0;
const h = new History<Shape[]>([], 50, 500, () => clock);

h.set([{ id: 1, x: 0 }]);                                  clock += 1000;
h.set([...h.present, { id: 2, x: 10 }]);                   clock += 1000;
// drag shape 2: many tiny moves within 500ms → one undo step
for (let x = 11; x <= 15; x++) { h.set(h.present.map(s => (s.id === 2 ? { ...s, x } : s))); clock += 100; }

console.log(h.present);                // [ { id: 1, x: 0 }, { id: 2, x: 15 } ]
h.undo();
console.log(h.present);                // [ { id: 1, x: 0 }, { id: 2, x: 10 } ]   (whole drag undone)
h.undo();
console.log(h.present.length, h.canRedo);   // 1 true
h.redo();
console.log(h.present.length);         // 2
clock += 1000;
h.set([]);                             // new change → redo cleared
console.log(h.canRedo);                // false
```

## Step 6 – React layer

```tsx
import { useCallback, useEffect, useReducer, useRef } from "react";

declare class History<T> {                                 // from core above
  constructor(present: T, limit?: number, groupMs?: number);
  present: T; set(next: T): void; undo(): void; redo(): void;
  readonly canUndo: boolean; readonly canRedo: boolean;
}

export function useUndoable<T>(initial: T, limit = 100, groupMs = 400) {
  const ref = useRef<History<T>>();
  if (!ref.current) ref.current = new History(initial, limit, groupMs);
  const [, bump] = useReducer((x: number) => x + 1, 0);
  const h = ref.current;

  const set = useCallback((next: T | ((prev: T) => T)) => {
    h.set(typeof next === "function" ? (next as (p: T) => T)(h.present) : next);
    bump();
  }, [h]);
  const undo = useCallback(() => { h.undo(); bump(); }, [h]);
  const redo = useCallback(() => { h.redo(); bump(); }, [h]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "z") return;
      e.preventDefault();
      e.shiftKey ? redo() : undo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  return { value: h.present, set, undo, redo, canUndo: h.canUndo, canRedo: h.canRedo };
}

export function NotesEditor() {
  const { value, set, undo, redo, canUndo, canRedo } = useUndoable("");
  return (
    <div>
      <button onClick={undo} disabled={!canUndo} aria-keyshortcuts="Control+Z">Undo</button>
      <button onClick={redo} disabled={!canRedo} aria-keyshortcuts="Control+Shift+Z">Redo</button>
      <textarea value={value} onChange={e => set(e.target.value)} aria-label="Notes" />
    </div>
  );
}
```

## Accessibility checklist

- [ ] Undo/Redo buttons with `aria-keyshortcuts`
- [ ] Disabled state when nothing to undo
- [ ] Screen reader announcement after undo (aria-live) for complex editors

## Performance

- Immutable updates + structural sharing → snapshots sasti (sirf badla hissa naya)
- History limit – memory bound
- Grouping – fewer steps, better UX
- Very big state (images) → Command/diff approach instead of snapshots

## Follow-up questions

::: details Snapshot vs Command kab?
Chhota/medium immutable state (forms, shapes) → snapshot (simple). Bada state ya server-side actions → Command (do/undo) ya diffs (Immer patches).
:::

::: details Collaborative editing (Google Docs) mein undo?
Sirf apne operations undo hote hain – OT/CRDT ke saath inverse operations; bahut complex, interview mein concept bolna kaafi.
:::

::: details Redux mein?
redux-undo library: reducer ko past/present/future wrapper mein lapet deti hai – same idea.
:::

## Silly doubts (koi sawaal chhota nahi hota)

::: details Naya change par future kyun clear?
Timeline ki branch badal gayi. Purane 'redo' steps ab naye state par apply nahi hote.
:::

::: details Object.is check kyun?
Same value dobara set hui toh history step mat banao – khaali undo steps irritating hain.
:::
