# Frontend LLD – how it's different

## Frontend LLD framework

```mermaid
flowchart TD
  A["1. Requirements: features + a11y + perf + devices"] --> B["2. Component API: props, events, slots/children"]
  B --> C["3. State model: kya state hai, kahan rahega (local / lifted / store / server cache)"]
  C --> D["4. Architecture: core logic vs UI layer"]
  D --> E["5. Code: core logic + React component"]
  E --> F["6. Accessibility, performance, edge cases, testing"]
```

## Backend LLD vs Frontend LLD

| Backend LLD | Frontend LLD |
|---|---|
| Classes, entities, relationships | **Components**, props, state |
| Interfaces between services | **Component API** (props/events) – doosre devs kaise use karenge |
| Concurrency: locks, transactions | Concurrency: **race conditions in fetch**, stale responses |
| Performance: DB, algorithms | Performance: **re-renders, bundle size, virtualization** |
| – | **Accessibility (a11y)**: keyboard, screen reader, ARIA |
| – | **UX states**: loading, empty, error, success |

## Har frontend LLD answer mein ye 6 cheezein

1. **Requirements** – features + non-functional (mobile? a11y? 10k items?).
2. **Component API** – props ke naam, types, defaults. Controlled vs uncontrolled.
3. **State model** – minimum state, derived values calculate karo, store mat karo.
4. **Core logic alag** – plain TS class/function (testable), React sirf wrapper.
5. **Accessibility** – keyboard navigation, focus, ARIA roles.
6. **Performance** – debounce, memo, virtualization, cancel stale requests.

## Controlled vs uncontrolled – har component ka sawaal

```tsx
import { useState } from "react";

// Controlled: parent owns value
export function ControlledInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <input value={value} onChange={e => onChange(e.target.value)} />;
}

// Uncontrolled: component owns value, parent can give a default
export function UncontrolledInput({ defaultValue = "" }: { defaultValue?: string }) {
  const [v, setV] = useState(defaultValue);
  return <input value={v} onChange={e => setV(e.target.value)} />;
}
```

Achhi library dono support karti hai: `value` diya → controlled, warna internal state.

## Is section ke problems

| Problem | Core concepts |
|---|---|
| [Component library](./component-library) | Variants, compound components, polymorphic `as`, controlled/uncontrolled |
| [Form builder](./form-builder) | Schema-driven UI, validation engine, conditional fields |
| [Autocomplete](./autocomplete) | Debounce, stale request cancel, cache, combobox a11y |
| [Infinite scroll](./infinite-scroll) | Cursor pagination, IntersectionObserver, dedupe, virtualization |
| [Undo / redo](./undo-redo) | Command vs snapshot, history stacks, immutable state |
| [Modal manager](./modal-manager) | Stack, portal, focus trap, promise-based `confirm()` |

## Silly doubts (koi sawaal chhota nahi hota)

::: details Frontend LLD aur Machine coding round same hain?
Close. Machine coding mein working UI banana hota hai (60–90 min). Frontend LLD mein design + API + trade-offs zyada discuss hote hain. Dono mein yahi framework kaam aata hai.
:::

::: details Kya React hi use karun?
Jo company use karti hai. Core logic plain TS mein rakhoge toh framework badalne par sirf UI layer badlegi.
:::

::: details Class components seekhne padenge?
Nahi. Modern React = function components + hooks.
:::
