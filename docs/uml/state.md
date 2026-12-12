# State diagrams

## Kab use karte hain?

Jab ek object ki **states** hon aur sirf kuch transitions allowed hon: Order, Elevator, Vending machine, Traffic light, Ticket booking.

## Example – Order lifecycle

```mermaid
stateDiagram-v2
  [*] --> Created
  Created --> Paid: pay()
  Created --> Cancelled: cancel()
  Paid --> Shipped: ship()
  Paid --> Refunded: cancel()
  Shipped --> Delivered: deliver()
  Delivered --> [*]
  Cancelled --> [*]
  Refunded --> [*]
```

Diagram se seedha **transition table** banta hai, aur table se code:

```ts
type OrderState = "Created" | "Paid" | "Shipped" | "Delivered" | "Cancelled" | "Refunded";
type Action = "pay" | "cancel" | "ship" | "deliver";

const transitions: Record<OrderState, Partial<Record<Action, OrderState>>> = {
  Created:   { pay: "Paid", cancel: "Cancelled" },
  Paid:      { ship: "Shipped", cancel: "Refunded" },
  Shipped:   { deliver: "Delivered" },
  Delivered: {},
  Cancelled: {},
  Refunded:  {},
};

class Order {
  state: OrderState = "Created";
  apply(action: Action) {
    const next = transitions[this.state][action];
    if (!next) throw new Error(`Cannot ${action} when ${this.state}`);
    this.state = next;
    return this.state;
  }
}

const o = new Order();
console.log(o.apply("pay"));    // Paid
console.log(o.apply("ship"));   // Shipped
try { o.apply("cancel"); } catch (e) { console.log((e as Error).message); }
// Cannot cancel when Shipped
```

Complex behaviour per state ho toh **State pattern** (Patterns section) use karo.

## Symbols

| Symbol | Matlab |
|---|---|
| `[*] -->` | Start |
| `--> [*]` | End |
| Box | State |
| Arrow + label | Transition (event/action) |

## Silly doubts (koi sawaal chhota nahi hota)

::: details State diagram aur flowchart mein fark?
Flowchart steps/decisions dikhata hai. State diagram ek object ki halaton (states) aur unke beech allowed jumps dikhata hai.
:::

::: details Kya har class ke liye state diagram banaun?
Nahi, sirf jinki lifecycle hai (status field wali classes).
:::
