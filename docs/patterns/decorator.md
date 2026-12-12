# Decorator

<p class="lead">Structural pattern · object par layers chadha ke features jodo</p>

::: tip Ek line mein
Object ko **wrap** karke usme naya behaviour jodo – bina original class badle aur bina subclasses ki explosion ke.
:::

**Real-life:** Coffee: plain coffee → milk add → sugar add → whipped cream add. Har add-on ek layer hai, price badhta jaata hai.

## Picture – UML class diagram

```mermaid
classDiagram
  class Coffee {
    <<interface>>
    +cost() number
    +desc() string
  }
  class SimpleCoffee
  class CoffeeDecorator {
    <<abstract>>
    #inner Coffee
  }
  class Milk
  class Sugar
  Coffee <|.. SimpleCoffee
  Coffee <|.. CoffeeDecorator
  CoffeeDecorator o-- Coffee : wraps
  CoffeeDecorator <|-- Milk
  CoffeeDecorator <|-- Sugar
```

## Flow – runtime par kya hota hai

```mermaid
flowchart LR
  A["Sugar"] --> B["Milk"] --> C["SimpleCoffee"]
  C -- "50" --> B
  B -- "50+20=70" --> A
  A -- "70+5=75" --> D["cost() = 75"]
```

## Problem – pattern ke bina

Subclasses se: `CoffeeWithMilk`, `CoffeeWithSugar`, `CoffeeWithMilkAndSugar`, `CoffeeWithMilkSugarCream`… har combination ki class – **explosion**.

## Code (TypeScript)

```ts
interface Coffee {
  cost(): number;
  desc(): string;
}

class SimpleCoffee implements Coffee {
  cost() { return 50; }
  desc() { return "Coffee"; }
}

abstract class CoffeeDecorator implements Coffee {
  constructor(protected inner: Coffee) {}
  abstract cost(): number;
  abstract desc(): string;
}

class Milk extends CoffeeDecorator {
  cost() { return this.inner.cost() + 20; }
  desc() { return this.inner.desc() + " + milk"; }
}
class Sugar extends CoffeeDecorator {
  cost() { return this.inner.cost() + 5; }
  desc() { return this.inner.desc() + " + sugar"; }
}
class Cream extends CoffeeDecorator {
  cost() { return this.inner.cost() + 30; }
  desc() { return this.inner.desc() + " + cream"; }
}

const order = new Sugar(new Milk(new SimpleCoffee()));
console.log(order.desc(), "=", order.cost());  // Coffee + milk + sugar = 75

const fancy = new Cream(new Milk(new Milk(new SimpleCoffee())));
console.log(fancy.desc(), "=", fancy.cost());  // Coffee + milk + milk + cream = 120
```

### Function decorator (JS style) – logging + retry

```ts
type Fn = (x: number) => number;

const withLogging = (fn: Fn): Fn => x => {
  const r = fn(x);
  console.log(`f(${x}) = ${r}`);
  return r;
};

const square: Fn = x => x * x;
const loggedSquare = withLogging(square);
loggedSquare(4);   // f(4) = 16
```

Express middleware, React HOCs (`withAuth(Component)`) – sab decorator idea hai.

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Features combination mein jodne hain (logging, caching, retry, auth) | Sirf ek fixed extra behaviour – seedha class mein daalo |
| Runtime par behaviour add/remove | Layers ka order confusing ho jaaye aur debug mushkil |
| Original class badal nahi sakte | – |

## Real world mein kahan dikhta hai

- Express/Koa middleware chain
- React HOC: `withRouter`, `connect()`
- TS/NestJS decorators `@Get()`, `@Injectable()` (syntax alag, idea same)
- Stream wrappers: gzip(encrypt(fileStream))

## Silly doubts (koi sawaal chhota nahi hota)

::: details TS ka @decorator syntax aur ye pattern same hai?
Idea same (wrap karke behaviour jodo), syntax alag. `@Log` ek function hai jo method/class ko wrap karta hai.
:::

::: details Decorator aur Proxy dono wrap karte hain – fark?
Decorator **naya behaviour jodta** hai. Proxy **access control** karta hai (lazy load, cache, permission) – interface aur purpose same rehta hai.
:::

::: details Order matter karta hai?
Haan. `Sugar(Milk(x))` aur `Milk(Sugar(x))` – price same par description ka order alag; logging/retry jaise cases mein behaviour bhi alag.
:::

## Interview questions

1. **Decorator vs inheritance?**  
   Decorator composes behaviour at runtime and avoids a subclass for every combination; inheritance is static and causes class explosion.
2. **Decorator ka real example?**  
   Express middleware, React HOCs, or wrapping a fetch client with retry + logging + auth headers.

## Quick quiz

1. Decorator class explosion kaise rokta hai?  
   **A.** Singleton se · **B.** Wrapping/composition se · **C.** Enum se · **D.** Static se
2. `new Sugar(new Milk(new SimpleCoffee())).cost()` (50+20+5)?  
   **A.** 50 · **B.** 70 · **C.** 75 · **D.** 55

::: details Answers (click to open)
1 → **B**  
2 → **C**
:::
