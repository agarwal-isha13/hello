# Abstract Factory

<p class="lead">Creational pattern · related objects ki poori family</p>

::: tip Ek line mein
**Ek saath kaam karne wale objects ki family** banane ka interface. Family badlo (light theme → dark theme), saare objects ek saath badal jaate hain.
:::

**Real-life:** IKEA furniture set: 'Modern' set lo toh chair, table, sofa sab modern. 'Victorian' lo toh sab Victorian. Mix nahi hota.

## Picture – UML class diagram

```mermaid
classDiagram
  class UIFactory {
    <<interface>>
    +createButton() Button
    +createInput() Input
  }
  class LightFactory
  class DarkFactory
  class Button {
    <<interface>>
    +render() string
  }
  class Input {
    <<interface>>
    +render() string
  }
  UIFactory <|.. LightFactory
  UIFactory <|.. DarkFactory
  Button <|.. LightButton
  Button <|.. DarkButton
  Input <|.. LightInput
  Input <|.. DarkInput
  LightFactory ..> LightButton
  LightFactory ..> LightInput
  DarkFactory ..> DarkButton
  DarkFactory ..> DarkInput
```

## Code (TypeScript)

```ts
interface Button { render(): string; }
interface Input { render(): string; }

interface UIFactory {
  createButton(): Button;
  createInput(): Input;
}

class LightButton implements Button { render() { return "[ Light Button ]"; } }
class LightInput implements Input { render() { return "[ light input ____ ]"; } }
class DarkButton implements Button { render() { return "[ Dark Button ]"; } }
class DarkInput implements Input { render() { return "[ dark input ____ ]"; } }

class LightFactory implements UIFactory {
  createButton() { return new LightButton(); }
  createInput() { return new LightInput(); }
}
class DarkFactory implements UIFactory {
  createButton() { return new DarkButton(); }
  createInput() { return new DarkInput(); }
}

// Client sirf factory interface jaanta hai
function renderLoginForm(ui: UIFactory) {
  return [ui.createInput().render(), ui.createButton().render()].join("  ");
}

const theme: "light" | "dark" = "dark";
const factory: UIFactory = theme === "dark" ? new DarkFactory() : new LightFactory();
console.log(renderLoginForm(factory));          // [ dark input ____ ]  [ Dark Button ]
console.log(renderLoginForm(new LightFactory())); // [ light input ____ ]  [ Light Button ]
```

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Objects ki families jo saath match honi chahiye (theme, OS, DB vendor) | Sirf ek type ka object banana hai (Factory Method kaafi) |
| Poori family ek jagah se switch karni ho | Families mein naya product type baar-baar add hota hai (har factory badalni padti hai) |

## Real world mein kahan dikhta hai

- UI kits / design systems with themes
- Cross-platform UI (Windows vs Mac widgets)
- Database drivers: connection + command + reader ek vendor ke

## Silly doubts (koi sawaal chhota nahi hota)

::: details Ye Factory Method se kitna alag hai?
Factory Method ek product. Abstract Factory kai related products ka set, aur guarantee ki sab ek hi family ke hon.
:::

::: details Naya product (Checkbox) add karna ho toh?
Interface aur **har** factory mein method add karna padega – ye is pattern ki kamzori hai.
:::

::: details React mein kahan?
Theme provider ek tarah ki abstract factory hai – components ek hi theme ke styles/elements lete hain.
:::

## Interview questions

1. **Abstract Factory kab use karoge?**  
   When a system must work with multiple families of related objects and ensure they're used together consistently.

## Quick quiz

1. Abstract Factory kya ensure karta hai?  
   **A.** Ek hi object · **B.** Ek family ke objects saath use hon · **C.** Fast creation · **D.** Lazy loading
2. Naya product type add karne mein kya badlega?  
   **A.** Kuch nahi · **B.** Sirf client · **C.** Interface + har concrete factory · **D.** Sirf ek factory

::: details Answers (click to open)
1 → **B**  
2 → **C**
:::
