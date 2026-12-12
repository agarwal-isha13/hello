# Abstract classes

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Kai classes ka common contract"] --> B{"Common code bhi share karna hai?"}
  B -- no --> I["interface"]
  B -- yes --> C["abstract class"]
  C --> D["abstract method = child must write"]
  C --> E["normal method = shared code"]
  C --> F["new AbstractClass() ❌ not allowed"]
```

## Simple explanation

**Abstract class = adhoori class.** Kuch methods ka code hai (sab share karenge), kuch methods sirf naam se declared hain – child class ko likhne padenge. Iska direct object nahi ban sakta.

Real-life: Form ka template. Naam, date, signature ki jagah fixed (common), "details" section har form alag bharta hai.

## Example – Template Method (common flow + custom steps)

```ts
abstract class ReportGenerator {
  // common flow – sab reports ka same
  generate(): string {
    const data = this.fetchData();
    const body = this.format(data);
    return `=== ${this.title()} ===\n${body}\n=== end ===`;
  }

  protected title(): string { return "Report"; }   // optional override

  protected abstract fetchData(): number[];          // child must implement
  protected abstract format(data: number[]): string; // child must implement
}

class SalesReport extends ReportGenerator {
  protected title() { return "Sales"; }
  protected fetchData() { return [120, 340, 90]; }
  protected format(d: number[]) { return d.map(n => `₹${n}`).join(", "); }
}

class VisitsReport extends ReportGenerator {
  protected fetchData() { return [5, 8]; }
  protected format(d: number[]) { return `total visits: ${d.reduce((a, b) => a + b, 0)}`; }
}

console.log(new SalesReport().generate());
// === Sales ===
// ₹120, ₹340, ₹90
// === end ===
console.log(new VisitsReport().generate());
// === Report ===
// total visits: 13
// === end ===

// new ReportGenerator();  // ❌ Error: Cannot create an instance of an abstract class
```

## Abstract class + interface together

```ts
interface Payable { pay(amount: number): string; }

abstract class BasePayment implements Payable {
  constructor(protected readonly fee: number) {}

  pay(amount: number) {
    const total = amount + this.fee;
    return `${this.name()} charged ${total}`;
  }

  protected abstract name(): string;
}

class Upi extends BasePayment { protected name() { return "UPI"; } }
class Card extends BasePayment { protected name() { return "Card"; } }

const methods: Payable[] = [new Upi(0), new Card(20)];
methods.forEach(m => console.log(m.pay(500)));
// UPI charged 500
// Card charged 520
```

Code `Payable` (interface) par depend karta hai, implementation `BasePayment` share karti hai.

## Interface vs abstract class

| | Interface | Abstract class |
|---|---|---|
| Code likh sakte ho | ❌ | ✅ |
| Constructor / fields | ❌ | ✅ |
| Ek class kitne | Kai `implements` | Sirf ek `extends` |
| Runtime par exist | ❌ | ✅ (JS class) |
| Use | Contract | Contract + shared code |

## Silly doubts (koi sawaal chhota nahi hota)

::: details Abstract class ka constructor ho sakta hai?
Haan. Child `super(...)` se call karta hai. Bas `new AbstractClass()` seedha nahi kar sakte.
:::

::: details Abstract method private ho sakta hai?
Nahi. Child ko likhna hai, toh `protected` ya `public` hona chahiye.
:::

::: details JS mein abstract kaise?
JS mein keyword nahi. `new.target` check aur base method mein `throw` – OOP section ka Abstraction page dekho.
:::

::: details Kab abstract class se bachna chahiye?
Jab sirf contract chahiye (interface kaafi), ya jab child ko do alag base classes chahiye (JS ek hi extend deta hai).
:::

## Quick quiz

1. `new ReportGenerator()` (abstract) kya hoga?  
   **A.** Object banega · **B.** Compile error · **C.** Runtime null · **D.** Warning
2. Common code + contract dono chahiye toh?  
   **A.** interface · **B.** abstract class · **C.** enum · **D.** type

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
