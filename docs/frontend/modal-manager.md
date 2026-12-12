# Modal manager

<p class="lead">Stack · portal · focus trap · promise-based confirm()</p>

::: tip Pehle khud try karo
Component ka **props API** aur **state** paper par likho, phir neeche se milao.
:::

## Problem

App-wide modal system: kahin se bhi `modal.open(...)` ya `await confirm("Delete?")` call karo. Multiple modals stack ho sakein, ESC se top wala band ho, focus modal ke andar trap rahe, band hone par focus wapas wahin jaaye jahan tha.

## Step 1 – Requirements

**Functional:**

- `open(content)` returns id; `close(id)`
- Stack: nested modals, top wala active
- `await confirm(msg)` → true/false
- ESC / backdrop click → close top
- Body scroll lock while open
- Focus trap + restore focus

**Non-functional (frontend interviews mein yahi farak padta hai):**

- Accessible dialog (`role=dialog`, `aria-modal`, labelled)
- Render outside app tree (portal) – z-index/overflow issues nahi
- Animations optional

## Step 2 – Component API (props)

| Prop | Type | Kyun |
|---|---|---|
| `open` | `(render: (close) => ReactNode, opts?) => string` | Imperative API from anywhere |
| `confirm` | `(message: string) => Promise<boolean>` | Promise = clean async flow |
| `closeOnEsc / closeOnBackdrop` | `boolean` | Per-modal options |

## Step 3 – State model

| State | Kahan |
|---|---|
| `stack: ModalEntry[]` | **Global store** (Observer) – kahin se bhi open/close |
| previous focus element | Har modal entry ke saath |
| resolve function (confirm) | Entry ke saath – close par call |

## Step 4 – Architecture

```mermaid
flowchart TD
  A["Any component: await modals.confirm('Delete?')"] --> S["ModalStore (stack + listeners)"]
  S -->|notify| H["ModalHost (portal to body)"]
  H --> D1["Dialog #1"]
  H --> D2["Dialog #2 (top: active, focus-trapped)"]
  D2 -->|"OK / Cancel / Esc"| S
  S -->|"resolve(true/false)"| A
```

## Step 5 – Core logic (framework-agnostic TypeScript)

Logic ko UI se alag rakho – test karna aasaan, aur React/Vue/Angular kahin bhi use ho sakta hai.

```ts
export interface ModalEntry { id: string; title: string; body: string; kind: "alert" | "confirm"; resolve?: (v: boolean) => void; }

export class ModalStore {
  private stack: ModalEntry[] = [];
  private snap: readonly ModalEntry[] = [];               // immutable snapshot for React
  private listeners = new Set<(s: readonly ModalEntry[]) => void>();
  private seq = 0;

  subscribe(fn: (s: readonly ModalEntry[]) => void) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  private emit() { this.snap = [...this.stack]; this.listeners.forEach(l => l(this.snap)); }
  get modals(): readonly ModalEntry[] { return this.snap; }
  get top() { return this.stack[this.stack.length - 1]; }

  alert(title: string, body = ""): string {
    const id = `m${++this.seq}`;
    this.stack.push({ id, title, body, kind: "alert" });
    this.emit();
    return id;
  }

  confirm(title: string, body = ""): Promise<boolean> {
    return new Promise(resolve => {
      this.stack.push({ id: `m${++this.seq}`, title, body, kind: "confirm", resolve });
      this.emit();
    });
  }

  close(id: string, result = false) {
    const i = this.stack.findIndex(m => m.id === id);
    if (i < 0) return;
    const [m] = this.stack.splice(i, 1);
    m.resolve?.(result);
    this.emit();
  }

  closeTop(result = false) { if (this.top) this.close(this.top.id, result); }   // ESC
}

export const modals = new ModalStore();   // one app-wide instance (module singleton)

// ---------------- demo ----------------
modals.subscribe(s => console.log("  stack:", s.map(m => m.title).join(" > ") || "(empty)"));

(async () => {
  const id = modals.alert("Settings");                 //   stack: Settings
  const answer = modals.confirm("Delete account?");    //   stack: Settings > Delete account?
  modals.closeTop(true);                               //   stack: Settings    (user clicked OK)
  console.log("confirmed:", await answer);             // confirmed: true
  modals.close(id);                                    //   stack: (empty)
  const a2 = modals.confirm("Discard draft?");         //   stack: Discard draft?
  modals.closeTop();                                   //   stack: (empty)     (ESC = false)
  console.log("discard:", await a2);                   // discard: false
})();
```

## Step 6 – React layer

```tsx
import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

interface ModalEntry { id: string; title: string; body: string; kind: "alert" | "confirm"; }
declare const modals: {                                    // from core above
  subscribe(fn: () => void): () => boolean;
  readonly modals: readonly ModalEntry[];
  close(id: string, result?: boolean): void;
  closeTop(result?: boolean): void;
};

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

function Dialog({ m, isTop }: { m: ModalEntry; isTop: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const restoreTo = useRef<Element | null>(null);

  useEffect(() => {
    restoreTo.current = document.activeElement;                       // remember who opened it
    ref.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    return () => (restoreTo.current as HTMLElement | null)?.focus?.(); // restore on close
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!isTop) return;
    if (e.key === "Escape") { e.stopPropagation(); modals.closeTop(false); }
    if (e.key === "Tab") {                                            // focus trap
      const els = Array.from(ref.current!.querySelectorAll<HTMLElement>(FOCUSABLE));
      const first = els[0], last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };

  return (
    <div className="backdrop" onMouseDown={e => { if (e.target === e.currentTarget && isTop) modals.close(m.id, false); }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={`${m.id}-title`} onKeyDown={onKeyDown}
           className="dialog" aria-hidden={!isTop || undefined}>
        <h2 id={`${m.id}-title`}>{m.title}</h2>
        {m.body && <p>{m.body}</p>}
        {m.kind === "confirm" && <button onClick={() => modals.close(m.id, false)}>Cancel</button>}
        <button onClick={() => modals.close(m.id, true)}>OK</button>
      </div>
    </div>
  );
}

export function ModalHost() {
  const stack = useSyncExternalStore(fn => { const off = modals.subscribe(fn); return () => { off(); }; }, () => modals.modals);

  useEffect(() => {                                                   // scroll lock
    document.body.style.overflow = stack.length ? "hidden" : "";
  }, [stack.length]);

  return createPortal(
    <>{stack.map((m, i) => <Dialog key={m.id} m={m} isTop={i === stack.length - 1} />)}</>,
    document.body,
  );
}

// usage anywhere:
// async function onDelete() { if (await modals.confirm("Delete account?")) api.delete(); }
```

> Note: `useSyncExternalStore` ko har change par **naya array reference** chahiye, aur bina change ke **same reference** – isliye store `emit()` par hi naya snapshot banata hai.

## Accessibility checklist

- [ ] `role=dialog` + `aria-modal=true` + `aria-labelledby`
- [ ] Open hote hi pehle focusable element par focus
- [ ] Tab / Shift+Tab modal ke andar hi ghoome (focus trap)
- [ ] ESC band kare; close par focus opener par wapas
- [ ] Background `inert` (screen reader aur keyboard ke liye band)
- [ ] Native `<dialog>` element bhi option hai – `showModal()` focus trap free deta hai

## Performance

- Portal se modal app tree ke bahar – parent ka `overflow:hidden`/z-index issue nahi
- Lazy-load heavy modal content
- Store snapshot immutable – useSyncExternalStore ke saath stable re-renders

## Follow-up questions

::: details Native `<dialog>` kyun nahi?
Ab ye achha option hai: `showModal()` backdrop, ESC, focus trap aur top-layer deta hai. Custom manager tab jab stacking/animations/global API chahiye.
:::

::: details Promise-based confirm ka fayda?
`if (await confirm()) doX()` – callbacks/state flags se clean, linear code.
:::

::: details Store singleton theek hai?
UI-wide ek modal stack sach mein ek hi hota hai, isliye module singleton theek hai. Tests ke liye `new ModalStore()` inject kar sakte ho.
:::

## Silly doubts (koi sawaal chhota nahi hota)

::: details Portal kya hai?
Component tree mein kahin bhi likho, DOM mein `document.body` ke andar render ho. React events phir bhi normal tarah bubble karte hain.
:::

::: details Focus trap kyun zaroori?
Keyboard user Tab dabaye aur focus peeche ke page par chala jaaye toh wo modal se bahar 'kho' jaata hai.
:::
