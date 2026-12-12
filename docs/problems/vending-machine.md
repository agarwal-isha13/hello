# Vending Machine

<p class="lead">Easy · Patterns: State pattern, Inventory</p>

::: tip Pehle khud try karo
45 minute ka timer lagao. Requirements padh ke khud diagram aur code banao, phir neeche se milao.
:::

## Problem

Vending machine design karo: product select, coins/notes insert, product dispense, change return, cancel/refund.

## Step 1 – Requirements

**Functional (must have):**

- Products with code, price, quantity
- Money insert (multiple times)
- Select product → dispense if enough money & stock
- Change return
- Cancel → refund
- Har state mein sirf valid actions

**Out of scope (bol do):**

- Card payment
- Exact coin denomination change-making (extension)

**Clarifying questions (aur hamara assumption):**

| Question | Assumption |
|---|---|
| Pehle money ya pehle product? | Pehle money, phir select |
| Change hamesha available? | Assume haan (extension: limited coins) |

## Step 2 – Entities

| Class / type | Responsibility |
|---|---|
| `Product` | code, name, price |
| `Inventory` | stock per code |
| `VendingMachine` | context: balance, state, inventory |
| `State` | Idle, HasMoney, (Dispensing) – har ek insert/select/cancel alag handle |
| `Result` | message + dispensed + change |

## Step 3 – Class diagram

```mermaid
classDiagram
  class VendingMachine {
    -state State
    -balance number
    -inventory Inventory
    +insert(amount number) string
    +select(code string) string
    +cancel() string
    +setState(s State) void
  }
  class State {
    <<interface>>
    +insert(m VendingMachine, amt number) string
    +select(m VendingMachine, code string) string
    +cancel(m VendingMachine) string
  }
  class IdleState
  class HasMoneyState
  class Inventory {
    -items Map
    +get(code string) Product
    +take(code string) void
  }
  VendingMachine --> State
  State <|.. IdleState
  State <|.. HasMoneyState
  VendingMachine *-- Inventory
```

## State

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> HasMoney: insert
  HasMoney --> HasMoney: insert more / select fails
  HasMoney --> Idle: select ok (dispense + change)
  HasMoney --> Idle: cancel (refund)
```

## Step 4 & 5 – Code (TypeScript)

```ts
interface Product { code: string; name: string; price: number; }

class Inventory {
  private items = new Map<string, { product: Product; qty: number }>();
  add(p: Product, qty: number) { this.items.set(p.code, { product: p, qty }); }
  get(code: string) { return this.items.get(code); }
  take(code: string) {
    const it = this.items.get(code);
    if (!it || it.qty === 0) throw new Error("Out of stock");
    it.qty--;
  }
}

interface State {
  insert(m: VendingMachine, amount: number): string;
  select(m: VendingMachine, code: string): string;
  cancel(m: VendingMachine): string;
}

class IdleState implements State {
  insert(m: VendingMachine, amount: number) {
    m.addBalance(amount);
    m.setState(new HasMoneyState());
    return `Balance ₹${m.balance}`;
  }
  select() { return "Insert money first"; }
  cancel() { return "Nothing to refund"; }
}

class HasMoneyState implements State {
  insert(m: VendingMachine, amount: number) { m.addBalance(amount); return `Balance ₹${m.balance}`; }

  select(m: VendingMachine, code: string) {
    const item = m.inventory.get(code);
    if (!item) return "Invalid code";
    if (item.qty === 0) return `${item.product.name} sold out`;
    if (m.balance < item.product.price) return `Need ₹${item.product.price - m.balance} more`;
    m.inventory.take(code);
    const change = m.balance - item.product.price;
    m.reset();
    m.setState(new IdleState());
    return `Dispensed ${item.product.name}, change ₹${change}`;
  }

  cancel(m: VendingMachine) {
    const refund = m.balance;
    m.reset();
    m.setState(new IdleState());
    return `Refunded ₹${refund}`;
  }
}

class VendingMachine {
  private state: State = new IdleState();
  balance = 0;
  constructor(public readonly inventory: Inventory) {}

  setState(s: State) { this.state = s; }
  addBalance(a: number) {
    if (a <= 0) throw new Error("Invalid amount");
    this.balance += a;
  }
  reset() { this.balance = 0; }

  insert(a: number) { return this.state.insert(this, a); }
  select(code: string) { return this.state.select(this, code); }
  cancel() { return this.state.cancel(this); }
}

// ---------------- demo ----------------
const inv = new Inventory();
inv.add({ code: "A1", name: "Coke", price: 40 }, 1);
inv.add({ code: "B2", name: "Chips", price: 20 }, 5);
const vm = new VendingMachine(inv);

console.log(vm.select("A1"));   // Insert money first
console.log(vm.insert(20));     // Balance ₹20
console.log(vm.select("A1"));   // Need ₹20 more
console.log(vm.insert(50));     // Balance ₹70
console.log(vm.select("A1"));   // Dispensed Coke, change ₹30
console.log(vm.insert(50));     // Balance ₹50
console.log(vm.select("A1"));   // Coke sold out
console.log(vm.cancel());       // Refunded ₹50
```

## Code walkthrough

1. Har state class sirf apne valid actions ko allow karti hai – koi bada switch nahi.
2. VendingMachine (context) ke paas balance + inventory; states unhe methods ke through badalti hain.
3. Inventory alag class – stock rules ek jagah (SRP).
4. Failure par state same rehti hai (HasMoney), user aur paise daal sakta hai ya cancel.

## Patterns & principles used

| Where | What |
|---|---|
| Idle/HasMoney | State |
| Inventory | SRP + encapsulation |
| Product as interface | Plain data model |

## Step 6 – Extensions (interviewer poochega)

| Ask | How the design handles it |
|---|---|
| Limited coins for change | `CoinBox` with denominations; greedy change-making; not possible → reject sale |
| Admin restock mode | `MaintenanceState` – sirf restock allowed |
| Card payment | `PaymentMethod` interface (Strategy): Cash, Card |

## Follow-up questions

::: details State pattern ki jagah enum kyun nahi?
Do states mein enum bhi chalega. 3+ states aur har state mein 3 methods ka alag behaviour ho toh State pattern clean rehta hai.
:::

::: details Do log ek saath button dabaayein?
Physical machine – ek hi user. Software version mein per-machine lock.
:::
