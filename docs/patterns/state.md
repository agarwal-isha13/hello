# State

<p class="lead">Behavioral pattern · state badle toh behaviour badle</p>

::: tip Ek line mein
Object ka behaviour uski **current state** par depend karta hai. Har state ko alag class banao; object state badalta hai toh behaviour apne aap badal jaata hai.
:::

**Real-life:** Vending machine: 'no coin' state mein button dabao – kuch nahi. 'Has coin' state mein button dabao – item nikalta hai. Machine same, behaviour state se.

## Picture – UML class diagram

```mermaid
classDiagram
  class VendingMachine {
    -state MachineState
    +setState(s MachineState) void
    +insertCoin() string
    +pressButton() string
  }
  class MachineState {
    <<interface>>
    +insertCoin(m VendingMachine) string
    +pressButton(m VendingMachine) string
  }
  class IdleState
  class HasCoinState
  class SoldOutState
  VendingMachine --> MachineState
  MachineState <|.. IdleState
  MachineState <|.. HasCoinState
  MachineState <|.. SoldOutState
```

## Flow – runtime par kya hota hai

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> HasCoin: insertCoin
  HasCoin --> Idle: pressButton (stock left)
  HasCoin --> SoldOut: pressButton (last item)
  SoldOut --> [*]
```

## Problem – pattern ke bina

```ts
// ❌ Har method mein state ka switch – naya state = har method badlo
// pressButton() { if (state==="IDLE") ... else if (state==="HAS_COIN") ... else if (state==="SOLD_OUT") ... }
```

## Code (TypeScript)

```ts
interface MachineState {
  insertCoin(m: VendingMachine): string;
  pressButton(m: VendingMachine): string;
}

class IdleState implements MachineState {
  insertCoin(m: VendingMachine) { m.setState(new HasCoinState()); return "Coin accepted"; }
  pressButton() { return "Insert coin first"; }
}

class HasCoinState implements MachineState {
  insertCoin() { return "Coin already inserted"; }
  pressButton(m: VendingMachine) {
    m.stock--;
    m.setState(m.stock > 0 ? new IdleState() : new SoldOutState());
    return "🥤 Here is your drink";
  }
}

class SoldOutState implements MachineState {
  insertCoin() { return "Sold out – coin returned"; }
  pressButton() { return "Sold out"; }
}

class VendingMachine {
  private state: MachineState = new IdleState();
  constructor(public stock: number) {}
  setState(s: MachineState) { this.state = s; }
  insertCoin() { return this.state.insertCoin(this); }
  pressButton() { return this.state.pressButton(this); }
}

const vm = new VendingMachine(1);
console.log(vm.pressButton());  // Insert coin first
console.log(vm.insertCoin());   // Coin accepted
console.log(vm.insertCoin());   // Coin already inserted
console.log(vm.pressButton());  // 🥤 Here is your drink
console.log(vm.insertCoin());   // Sold out – coin returned
```

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Object ki clear states hain aur har state mein methods alag behave karte hain | 2–3 states aur simple rules – transition table / enum kaafi (UML → State diagrams page) |
| Har method mein bada switch(state) | States ka behaviour almost same |

## Real world mein kahan dikhta hai

- Order / payment lifecycle
- Vending machine, ATM, elevator, traffic light (LLD favourites)
- TCP connection states
- XState library in React apps

## Silly doubts (koi sawaal chhota nahi hota)

::: details State pattern vs simple status enum?
Sirf status check karna hai toh enum + transition table. Har state mein bahut alag behaviour (kai methods) ho toh State pattern.
:::

::: details State change kaun karta hai – context ya state?
Dono chalte hain. Yahan state classes khud next state set karti hain – rules ek jagah rehte hain.
:::

## Interview questions

1. **State vs Strategy?**  
   Both delegate to an object; in State the object switches itself based on internal transitions, in Strategy the client picks the algorithm.

## Quick quiz

1. State pattern kaunsa smell hatata hai?  
   **A.** Long constructor · **B.** Har method mein switch(state) · **C.** Global variable · **D.** Deep chain
2. HasCoin state mein button dabaya, stock 0 hua – next state?  
   **A.** Idle · **B.** HasCoin · **C.** SoldOut · **D.** Error

::: details Answers (click to open)
1 → **B**  
2 → **C**
:::
