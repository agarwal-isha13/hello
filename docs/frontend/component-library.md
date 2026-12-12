# Component library (Button, Tabs)

<p class="lead">Variants · compound components · polymorphic as · controlled/uncontrolled</p>

::: tip Pehle khud try karo
Component ka **props API** aur **state** paper par likho, phir neeche se milao.
:::

## Problem

Team ke liye ek chhoti design-system library banao: **Button** (variants, sizes, loading, link ki tarah bhi render ho sake) aur **Tabs** (compound component, keyboard navigation, controlled + uncontrolled).

## Step 1 – Requirements

**Functional:**

- Button: variant (primary/secondary/danger), size, loading, disabled, icon
- Button `as="a"` ho toh link render ho (polymorphic)
- Tabs: `<Tabs><Tabs.List><Tabs.Tab/></Tabs.List><Tabs.Panel/></Tabs>` style
- Tabs controlled (`value`, `onChange`) ya uncontrolled (`defaultValue`)

**Non-functional (frontend interviews mein yahi farak padta hai):**

- Accessible by default (roles, keyboard, focus visible)
- Consistent styling via tokens (CSS variables)
- Tree-shakeable, small bundle
- TypeScript props with good autocomplete

## Step 2 – Component API (props)

| Prop | Type | Kyun |
|---|---|---|
| `variant` | `"primary" | "secondary" | "danger"` | Look; union = autocomplete + typo safety |
| `size` | `"sm" | "md" | "lg"` | Spacing tokens |
| `loading` | `boolean` | Spinner + disabled + aria-busy |
| `as` | `"button" | "a"` | Polymorphic: link jaisa dikhe par anchor ho |
| `value / defaultValue` | `string` | Tabs controlled vs uncontrolled |
| `onChange` | `(value: string) => void` | Tabs selection change |

## Step 3 – State model

| Component | State | Kahan |
|---|---|---|
| Button | koi nahi (stateless) | – |
| Tabs | `selected` tab id | Tabs root – **context** se Tab/Panel ko milta hai |

**Rule:** agar parent ne `value` diya → controlled (parent ka state use karo), warna internal `useState(defaultValue)`.

## Step 4 – Architecture

```mermaid
flowchart TD
  T["Tabs (root) – holds selected via useControllable"] -->|context| L["Tabs.List role=tablist"]
  L --> T1["Tabs.Tab role=tab"]
  L --> T2["Tabs.Tab role=tab"]
  T -->|context| P1["Tabs.Panel role=tabpanel"]
  T -->|context| P2["Tabs.Panel role=tabpanel"]
```

## Step 5 – Core logic (framework-agnostic TypeScript)

Logic ko UI se alag rakho – test karna aasaan, aur React/Vue/Angular kahin bhi use ho sakta hai.

```ts
// Pure helpers – no React. Easy to unit test.
export type Variant = "primary" | "secondary" | "danger";
export type Size = "sm" | "md" | "lg";

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = ""): string {
  return ["btn", `btn--${variant}`, `btn--${size}`, extra].filter(Boolean).join(" ");
}

// Roving keyboard navigation for a tab list (Left/Right/Home/End)
export function nextTabIndex(key: string, current: number, count: number): number {
  switch (key) {
    case "ArrowRight": return (current + 1) % count;
    case "ArrowLeft": return (current - 1 + count) % count;
    case "Home": return 0;
    case "End": return count - 1;
    default: return current;
  }
}

console.log(buttonClass("danger", "sm"));          // btn btn--danger btn--sm
console.log(nextTabIndex("ArrowRight", 2, 3));     // 0  (wraps around)
console.log(nextTabIndex("ArrowLeft", 0, 3));      // 2
console.log(nextTabIndex("End", 0, 3));            // 2
```

## Step 6 – React layer

```tsx
import { createContext, useContext, useId, useRef, useState, type ReactNode, type ComponentPropsWithoutRef } from "react";

type Variant = "primary" | "secondary" | "danger";
type Size = "sm" | "md" | "lg";
const buttonClass = (v: Variant, s: Size) => `btn btn--${v} btn--${s}`;

// ---------- Button (polymorphic) ----------
type ButtonOwnProps = { variant?: Variant; size?: Size; loading?: boolean };
type ButtonProps =
  | (ButtonOwnProps & { as?: "button" } & ComponentPropsWithoutRef<"button">)
  | (ButtonOwnProps & { as: "a" } & ComponentPropsWithoutRef<"a">);

export function Button(props: ButtonProps) {
  const { variant = "primary", size = "md", loading = false, children } = props;
  const cls = buttonClass(variant, size);
  if (props.as === "a") {
    const { as, variant: _v, size: _s, loading: _l, ...rest } = props;
    return <a {...rest} className={cls}>{children}</a>;
  }
  const { as, variant: _v, size: _s, loading: _l, disabled, ...rest } = props;
  return (
    <button {...rest} className={cls} disabled={disabled || loading} aria-busy={loading || undefined}>
      {loading ? "Loading…" : children}
    </button>
  );
}

// ---------- controlled / uncontrolled helper ----------
function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void) {
  const [inner, setInner] = useState(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : inner;
  const set = (v: T) => { if (!isControlled) setInner(v); onChange?.(v); };
  return [current, set] as const;
}

// ---------- Tabs (compound component) ----------
type TabsCtx = { selected: string; select: (v: string) => void; baseId: string };
const Ctx = createContext<TabsCtx | null>(null);
const useTabs = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("Tabs.* must be used inside <Tabs>");
  return c;
};

type TabsProps = { value?: string; defaultValue: string; onChange?: (v: string) => void; children: ReactNode };

export function Tabs({ value, defaultValue, onChange, children }: TabsProps) {
  const [selected, select] = useControllable(value, defaultValue, onChange);
  const baseId = useId();
  return <Ctx.Provider value={{ selected, select, baseId }}>{children}</Ctx.Provider>;
}

function List({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const onKeyDown = (e: React.KeyboardEvent) => {
    const tabs = Array.from(ref.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? []);
    const i = tabs.indexOf(document.activeElement as HTMLButtonElement);
    const keys = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 } as Record<string, number>;
    if (e.key in keys) { e.preventDefault(); tabs[keys[e.key]]?.focus(); tabs[keys[e.key]]?.click(); }
  };
  return <div role="tablist" ref={ref} onKeyDown={onKeyDown}>{children}</div>;
}

function Tab({ value, children }: { value: string; children: ReactNode }) {
  const { selected, select, baseId } = useTabs();
  const active = selected === value;
  return (
    <button role="tab" id={`${baseId}-tab-${value}`} aria-selected={active}
            aria-controls={`${baseId}-panel-${value}`} tabIndex={active ? 0 : -1}
            onClick={() => select(value)}>
      {children}
    </button>
  );
}

function Panel({ value, children }: { value: string; children: ReactNode }) {
  const { selected, baseId } = useTabs();
  if (selected !== value) return null;
  return <div role="tabpanel" id={`${baseId}-panel-${value}`} aria-labelledby={`${baseId}-tab-${value}`}>{children}</div>;
}

Tabs.List = List;
Tabs.Tab = Tab;
Tabs.Panel = Panel;

// ---------- usage ----------
export function Demo() {
  return (
    <>
      <Button variant="danger" loading>Delete</Button>
      <Button as="a" href="/docs" variant="secondary">Read docs</Button>
      <Tabs defaultValue="oop">
        <Tabs.List>
          <Tabs.Tab value="oop">OOP</Tabs.Tab>
          <Tabs.Tab value="solid">SOLID</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="oop">Classes, objects…</Tabs.Panel>
        <Tabs.Panel value="solid">S, O, L, I, D…</Tabs.Panel>
      </Tabs>
    </>
  );
}
```

## Accessibility checklist

- [ ] Native `<button>` / `<a>` use karo – div par onClick nahi
- [ ] Tabs: `role=tablist/tab/tabpanel`, `aria-selected`, `aria-controls`
- [ ] Roving tabindex: sirf active tab Tab key se focus ho, baaki Arrow keys se
- [ ] Loading button: `aria-busy`, disabled
- [ ] Visible focus ring (`:focus-visible`)

## Performance

- Stateless Button – re-render sasta
- Context value badalne par sirf Tabs subtree re-render
- Styles CSS variables (tokens) se – theme switch bina JS
- Har component alag export → tree-shaking

## Follow-up questions

::: details Compound component pattern kyun?
User markup control karta hai (icons, order, extra elements) aur state Tabs root share karta hai via context. Props ki lambi list (`tabs=[{label, content}]`) se zyada flexible.
:::

::: details Polymorphic `as` ka TypeScript challenge?
`as='a'` par `href` allowed, `as='button'` par `type`. Discriminated union of props (jaisa upar) ya generic `as` with `ComponentPropsWithoutRef<T>`.
:::

::: details Theming kaise?
CSS variables (`--btn-bg`) tokens; dark theme = variables override. Design tokens JSON → CSS generate.
:::

## Silly doubts (koi sawaal chhota nahi hota)

::: details Button ko div se kyun nahi banate?
Div keyboard (Enter/Space) aur screen reader ke liye button nahi hai. Native button free mein ye sab deta hai.
:::

::: details `Tabs.List = List` likhna allowed hai?
Haan, function bhi object hai – static property laga sakte ho. Isse `Tabs.Tab` jaisa clean API milta hai.
:::

::: details useId kya hai?
React 18 ka hook – unique, SSR-safe id deta hai, aria attributes jodne ke liye.
:::
