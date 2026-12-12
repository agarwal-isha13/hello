# Strategy

<p class="lead">Behavioral pattern · algorithm ko runtime par badlo</p>

::: tip Ek line mein
Ek kaam ke **kai tareeke** (algorithms) hon toh har tareeke ko alag class banao, aur runtime par jo chahiye wo plug karo.
:::

**Real-life:** Google Maps: car, bike, walk, metro – destination same, route nikaalne ka tareeka alag. Tum button se 'strategy' badalti ho.

## Picture – UML class diagram

```mermaid
classDiagram
  class FeeStrategy {
    <<interface>>
    +calculate(hours number) number
  }
  class HourlyFee
  class WeekendFee
  class FlatFee
  class ParkingLot {
    -fee FeeStrategy
    +setFeeStrategy(s FeeStrategy) void
    +checkout(hours number) number
  }
  FeeStrategy <|.. HourlyFee
  FeeStrategy <|.. WeekendFee
  FeeStrategy <|.. FlatFee
  ParkingLot --> FeeStrategy
```

## Flow – runtime par kya hota hai

```mermaid
flowchart TD
  A["ParkingLot.checkout(3)"] --> B["this.fee.calculate(3)"]
  B --> C{"Which strategy is plugged in?"}
  C -- HourlyFee --> D["3 × 30 = 90"]
  C -- WeekendFee --> E["3 × 50 = 150"]
  C -- FlatFee --> F["100"]
```

## Problem – pattern ke bina

```ts
// ❌ Har naya pricing rule = yahi function badlo (OCP violation)
function fee(hours: number, type: string) {
  if (type === "hourly") return hours * 30;
  if (type === "weekend") return hours * 50;
  if (type === "flat") return 100;
  return 0;
}
```

## Code (TypeScript)

```ts
interface FeeStrategy {
  calculate(hours: number): number;
}

class HourlyFee implements FeeStrategy { calculate(h: number) { return h * 30; } }
class WeekendFee implements FeeStrategy { calculate(h: number) { return h * 50; } }
class FlatFee implements FeeStrategy { calculate() { return 100; } }

class ParkingLot {
  constructor(private fee: FeeStrategy) {}
  setFeeStrategy(s: FeeStrategy) { this.fee = s; }          // runtime swap
  checkout(hours: number) { return this.fee.calculate(hours); }
}

const lot = new ParkingLot(new HourlyFee());
console.log(lot.checkout(3));          // 90
lot.setFeeStrategy(new WeekendFee());
console.log(lot.checkout(3));          // 150
lot.setFeeStrategy(new FlatFee());
console.log(lot.checkout(3));          // 100
```

### JS shortcut – functions as strategies

```ts
type SortStrategy = (a: number, b: number) => number;
const ascending: SortStrategy = (a, b) => a - b;
const descending: SortStrategy = (a, b) => b - a;

console.log([3, 1, 2].sort(ascending));   // [ 1, 2, 3 ]
console.log([3, 1, 2].sort(descending));  // [ 3, 2, 1 ]
```

`Array.prototype.sort(compareFn)` khud Strategy pattern hai!

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Ek kaam ke kai interchangeable algorithms (pricing, sorting, routing, validation) | Sirf 2 simple branches jo kabhi nahi badlenge |
| Lamba if/else ya switch on type | Strategies ek doosre ka state share karti hain |
| Runtime par behaviour badalna | – |

## Real world mein kahan dikhta hai

- `array.sort(compareFn)`
- Passport.js authentication strategies
- Payment method selection
- Compression: gzip / brotli
- LLD: parking fee, elevator scheduling, splitwise split type

## Silly doubts (koi sawaal chhota nahi hota)

::: details Strategy aur State same lagte hain!
Structure same. Strategy client **bahar se choose** karta hai. State object **khud** apni state badalta hai (andar ke rules se).
:::

::: details Har strategy ke liye class zaroori hai?
JS mein function bhi kaafi hai. Class tab jab strategy ka apna config/state ho.
:::

::: details Strategy kaun choose karega?
Client, config, ya ek factory (`FeeStrategyFactory.for(dayType)`). Strategy + Factory common combo hai.
:::

## Interview questions

1. **Strategy pattern ka LLD example?**  
   Parking fee calculation, splitwise split types (equal/exact/percent), elevator scheduling algorithms.
2. **Strategy aur OCP ka relation?**  
   New behaviour = new strategy class; the context class never changes – that's Open/Closed.

## Quick quiz

1. `[3,1,2].sort((a,b)=>a-b)` kis pattern ka example?  
   **A.** Observer · **B.** Strategy · **C.** Singleton · **D.** Proxy
2. Strategy kaunsa principle follow karata hai?  
   **A.** DRY · **B.** Open/Closed · **C.** YAGNI · **D.** Demeter

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
