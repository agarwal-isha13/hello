# ATM

<p class="lead">Medium · Patterns: State, Chain of Responsibility (cash dispense), Strategy</p>

::: tip Pehle khud try karo
45 minute ka timer lagao. Requirements padh ke khud diagram aur code banao, phir neeche se milao.
:::

## Problem

ATM design: card insert, PIN verify (3 galat = card block), balance check, withdraw (notes ke denomination mein), ATM mein cash limited.

## Step 1 – Requirements

**Functional (must have):**

- States: IDLE → CARD_INSERTED → AUTHENTICATED
- PIN 3 attempts, phir card blocked
- Balance enquiry
- Withdraw: multiple of 100, account balance aur ATM cash dono check
- Notes dispense: ₹2000/500/200/100 greedy with availability
- Eject card / cancel any time

**Out of scope (bol do):**

- Deposit, mini statement (extension)
- Bank network protocol

**Clarifying questions (aur hamara assumption):**

| Question | Assumption |
|---|---|
| Dispense possible na ho (notes nahi)? | Transaction reject, balance untouched |
| Daily limit? | Extension |

## Step 2 – Entities

| Class / type | Responsibility |
|---|---|
| `Card, Account` | bank side data |
| `BankService` | interface: verifyPin, balance, debit |
| `CashDispenser` | chain of note handlers |
| `ATM` | context with state |
| `ATMState` | Idle, CardInserted, Authenticated |

## Step 3 – Class diagram

```mermaid
classDiagram
  class ATM {
    -state ATMState
    -card Card
    +insertCard(c Card) string
    +enterPin(pin string) string
    +withdraw(amount number) string
    +eject() string
  }
  class ATMState {
    <<interface>>
  }
  class IdleState
  class CardInsertedState
  class AuthenticatedState
  class NoteHandler {
    -note number
    -count number
    -next NoteHandler
    +plan(amount number) Map
  }
  class BankService {
    <<interface>>
    +verifyPin(card, pin) boolean
    +balance(card) number
    +debit(card, amount) void
  }
  ATM --> ATMState
  ATMState <|.. IdleState
  ATMState <|.. CardInsertedState
  ATMState <|.. AuthenticatedState
  ATM *-- NoteHandler
  NoteHandler --> NoteHandler : next
  ATM --> BankService
```

## Step 4 & 5 – Code (TypeScript)

```ts
interface Card { number: string; blocked: boolean; }

interface BankService {
  verifyPin(card: Card, pin: string): boolean;
  balance(card: Card): number;
  debit(card: Card, amount: number): void;
}

// ----- Chain of Responsibility: each handler gives as many of its note as possible -----
class NoteHandler {
  private next: NoteHandler | null = null;
  constructor(public readonly note: number, public count: number) {}
  setNext(n: NoteHandler) { this.next = n; return n; }

  plan(amount: number, out = new Map<number, number>()): Map<number, number> | null {
    const use = Math.min(Math.floor(amount / this.note), this.count);
    if (use) out.set(this.note, use);
    const rest = amount - use * this.note;
    if (rest === 0) return out;
    return this.next ? this.next.plan(rest, out) : null;          // null = cannot dispense
  }
  commit(plan: Map<number, number>) {
    this.count -= plan.get(this.note) ?? 0;
    this.next?.commit(plan);
  }
}

// ----- State pattern -----
interface ATMState {
  insertCard(atm: ATM, c: Card): string;
  enterPin(atm: ATM, pin: string): string;
  withdraw(atm: ATM, amount: number): string;
}

class IdleState implements ATMState {
  insertCard(atm: ATM, c: Card) {
    if (c.blocked) return "Card is blocked";
    atm.card = c; atm.attempts = 0;
    atm.setState(new CardInsertedState());
    return "Enter PIN";
  }
  enterPin() { return "Insert card first"; }
  withdraw() { return "Insert card first"; }
}

class CardInsertedState implements ATMState {
  insertCard() { return "Card already inside"; }
  enterPin(atm: ATM, pin: string) {
    if (atm.bank.verifyPin(atm.card!, pin)) { atm.setState(new AuthenticatedState()); return "PIN OK"; }
    if (++atm.attempts >= 3) { atm.card!.blocked = true; atm.eject(); return "Wrong PIN 3 times – card blocked"; }
    return `Wrong PIN (${3 - atm.attempts} left)`;
  }
  withdraw() { return "Enter PIN first"; }
}

class AuthenticatedState implements ATMState {
  insertCard() { return "Card already inside"; }
  enterPin() { return "Already authenticated"; }
  withdraw(atm: ATM, amount: number) {
    if (amount <= 0 || amount % 100) return "Amount must be a multiple of 100";
    if (atm.bank.balance(atm.card!) < amount) return "Insufficient balance";
    const plan = atm.cash.plan(amount);
    if (!plan) return "ATM cannot dispense this amount";
    atm.bank.debit(atm.card!, amount);
    atm.cash.commit(plan);
    const notes = [...plan].map(([n, c]) => `${c}×₹${n}`).join(" + ");
    return `Dispensed ${notes}`;
  }
}

class ATM {
  card: Card | null = null;
  attempts = 0;
  private state: ATMState = new IdleState();
  readonly cash: NoteHandler;

  constructor(public readonly bank: BankService, notes: [number, number][]) {
    const handlers = notes.sort((a, b) => b[0] - a[0]).map(([n, c]) => new NoteHandler(n, c));
    handlers.reduce((a, b) => a.setNext(b));
    this.cash = handlers[0];
  }
  setState(s: ATMState) { this.state = s; }
  insertCard(c: Card) { return this.state.insertCard(this, c); }
  enterPin(p: string) { return this.state.enterPin(this, p); }
  withdraw(a: number) { return this.state.withdraw(this, a); }
  eject() { this.card = null; this.setState(new IdleState()); return "Card ejected"; }
}

// ---------------- demo ----------------
const balances = new Map([["1111", 10000]]);
const bank: BankService = {
  verifyPin: (c, pin) => pin === "1234",
  balance: c => balances.get(c.number) ?? 0,
  debit: (c, a) => balances.set(c.number, balances.get(c.number)! - a),
};
const atm = new ATM(bank, [[500, 2], [2000, 1], [100, 10]]);
const card: Card = { number: "1111", blocked: false };

console.log(atm.withdraw(500));       // Insert card first
console.log(atm.insertCard(card));    // Enter PIN
console.log(atm.enterPin("0000"));    // Wrong PIN (2 left)
console.log(atm.enterPin("1234"));    // PIN OK
console.log(atm.withdraw(3300));      // Dispensed 1×₹2000 + 2×₹500 + 3×₹100
console.log(atm.withdraw(2000));      // ATM cannot dispense this amount  (only 7×₹100 left)
console.log(balances.get("1111"));    // 6700
console.log(atm.eject());             // Card ejected
```

## Code walkthrough

1. ATM ka behaviour state par depend – teen state classes, koi bada switch nahi.
2. PIN attempts ATM context mein; 3 galat = card blocked + eject.
3. Cash dispense = Chain of Responsibility: ₹2000 handler → ₹500 → ₹200 → ₹100. Pehle **plan**, phir **commit** – fail hone par kuch nahi badla.
4. Bank interface ke peeche (DIP) – test mein fake bank.

## Patterns & principles used

| Where | What |
|---|---|
| ATM states | State |
| Note dispensing | Chain of Responsibility |
| BankService | DIP / Adapter to bank network |

## Step 6 – Extensions (interviewer poochega)

| Ask | How the design handles it |
|---|---|
| Deposit | New method in AuthenticatedState + note counting |
| Daily withdrawal limit | Policy check before plan (`WithdrawalPolicy` chain) |
| Mini statement | BankService.transactions(card) – new operation |

## Follow-up questions

::: details Greedy hamesha sahi notes dega?
Indian denominations (2000/500/200/100) ke liye mostly haan, par limited notes ke saath greedy fail ho sakta hai jab koi aur combination possible ho. Perfect answer = DP/backtracking; interview mein bolo.
:::

::: details Debit aur dispense ke beech machine fail?
Transaction log + reversal: pehle 'pending debit', notes nikle tab confirm; warna auto-reverse. Ye real ATMs ka flow hai.
:::
