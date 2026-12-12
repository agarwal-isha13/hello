# Interpreter

<p class="lead">Behavioral pattern · chhoti language ke rules ko classes bana do</p>

::: tip Ek line mein
Ek chhoti language / expression grammar ke **har rule ko class** banao, aur expressions ko us tree se evaluate karo.
:::

**Real-life:** Calculator: '2 + 3 * 4' – har number aur operator ek node, tree banta hai, tree solve hota hai.

## Picture – UML class diagram

```mermaid
classDiagram
  class Expr {
    <<interface>>
    +evaluate(ctx Map) number
  }
  class Num
  class Var
  class Add
  class Mul
  Expr <|.. Num
  Expr <|.. Var
  Expr <|.. Add
  Expr <|.. Mul
  Add o-- Expr : left, right
  Mul o-- Expr : left, right
```

## Code (TypeScript)

```ts
type Ctx = Record<string, number>;

interface Expr { evaluate(ctx: Ctx): number; }

class Num implements Expr { constructor(private n: number) {} evaluate() { return this.n; } }
class Var implements Expr { constructor(private name: string) {} evaluate(c: Ctx) { return c[this.name] ?? 0; } }
class Add implements Expr {
  constructor(private l: Expr, private r: Expr) {}
  evaluate(c: Ctx) { return this.l.evaluate(c) + this.r.evaluate(c); }
}
class Mul implements Expr {
  constructor(private l: Expr, private r: Expr) {}
  evaluate(c: Ctx) { return this.l.evaluate(c) * this.r.evaluate(c); }
}
class Gt implements Expr {
  constructor(private l: Expr, private r: Expr) {}
  evaluate(c: Ctx) { return this.l.evaluate(c) > this.r.evaluate(c) ? 1 : 0; }
}

// price * qty + 50  > 1000 ?   (free shipping rule)
const total = new Add(new Mul(new Var("price"), new Var("qty")), new Num(50));
const freeShipping = new Gt(total, new Num(1000));

console.log(total.evaluate({ price: 300, qty: 3 }));        // 950
console.log(freeShipping.evaluate({ price: 300, qty: 3 })); // 0
console.log(freeShipping.evaluate({ price: 400, qty: 3 })); // 1
```

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Chhota DSL: discount rules, filters, search queries | Grammar badi hai – parser generator / existing library use karo |
| Rules user/admin configure karte hain aur runtime par evaluate | Performance critical evaluation |

## Real world mein kahan dikhta hai

- Regex engines, SQL WHERE parsing
- Rule engines (discount: 'cart > 1000 AND user = premium')
- Template languages, math expression evaluators
- MongoDB query objects `{ age: { $gt: 18 } }`

## Silly doubts (koi sawaal chhota nahi hota)

::: details Interpreter aur Composite same lagte hain.
Structure Composite hi hai (tree of nodes). Interpreter ka focus: ek language ke grammar rules ko evaluate karna.
:::

::: details Ye pattern interview mein aata hai?
Rarely. 23 patterns ki list poori karne ke liye jaanna kaafi hai.
:::

## Interview questions

1. **Interpreter kab?**  
   For a simple, stable grammar where you build an AST of rule objects and evaluate it.

## Quick quiz

1. Interpreter mein expression kis shape mein hota hai?  
   **A.** List · **B.** Tree · **C.** Map · **D.** Queue

::: details Answers (click to open)
1 → **B**
:::
