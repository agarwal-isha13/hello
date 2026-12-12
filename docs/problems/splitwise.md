# Splitwise (Expense Sharing)

<p class="lead">Medium · Patterns: Strategy (split types), Factory, Graph simplification</p>

::: tip Pehle khud try karo
45 minute ka timer lagao. Requirements padh ke khud diagram aur code banao, phir neeche se milao.
:::

## Problem

Group expenses track karo. Koi pay karta hai, kharcha EQUAL / EXACT / PERCENT split hota hai. Har user ka balance aur "kaun kisko kitna dega" dikhao, debts simplify karo.

## Step 1 – Requirements

**Functional (must have):**

- Users, groups
- Add expense: payer, amount, participants, split type
- EQUAL, EXACT, PERCENT splits with validation
- Balance sheet: net per user
- Simplify debts (minimum transactions)

**Out of scope (bol do):**

- Currency conversion
- Notifications, settle-up payments

**Clarifying questions (aur hamara assumption):**

| Question | Assumption |
|---|---|
| Paise ki precision? | Paise (integers) mein store karo – floating errors se bachne ke liye |
| Equal split remainder? | Pehle participants ko extra 1 paisa |

## Step 2 – Entities

| Class / type | Responsibility |
|---|---|
| `User` | id, name |
| `Split` | user + amount (paise) |
| `SplitStrategy` | interface: compute(amount, users, meta) → Split[] |
| `Expense` | payer, amount, splits |
| `BalanceSheet` | net balance per user |
| `ExpenseService` | add expense, balances, simplify |

## Step 3 – Class diagram

```mermaid
classDiagram
  class ExpenseService {
    -balances Map
    +addExpense(payer, amount, users, type, values) Expense
    +balances() Map
    +settlements() string[]
  }
  class SplitStrategy {
    <<interface>>
    +compute(total number, users string[], values number[]) Split[]
  }
  class EqualSplit
  class ExactSplit
  class PercentSplit
  class Expense {
    +payer string
    +amount number
    +splits Split[]
  }
  ExpenseService --> SplitStrategy
  SplitStrategy <|.. EqualSplit
  SplitStrategy <|.. ExactSplit
  SplitStrategy <|.. PercentSplit
  ExpenseService o-- Expense
```

## Step 4 & 5 – Code (TypeScript)

```ts
type SplitType = "EQUAL" | "EXACT" | "PERCENT";
interface Split { user: string; paise: number; }

interface SplitStrategy {
  compute(totalPaise: number, users: string[], values: number[]): Split[];
}

class EqualSplit implements SplitStrategy {
  compute(total: number, users: string[]) {
    const base = Math.floor(total / users.length);
    let extra = total - base * users.length;               // leftover paise
    return users.map(u => ({ user: u, paise: base + (extra-- > 0 ? 1 : 0) }));
  }
}

class ExactSplit implements SplitStrategy {
  compute(total: number, users: string[], values: number[]) {
    const paise = values.map(v => Math.round(v * 100));
    if (paise.reduce((a, b) => a + b, 0) !== total) throw new Error("Exact amounts must add up to total");
    return users.map((u, i) => ({ user: u, paise: paise[i] }));
  }
}

class PercentSplit implements SplitStrategy {
  compute(total: number, users: string[], values: number[]) {
    if (values.reduce((a, b) => a + b, 0) !== 100) throw new Error("Percents must add up to 100");
    const splits = users.map((u, i) => ({ user: u, paise: Math.floor((total * values[i]) / 100) }));
    splits[0].paise += total - splits.reduce((a, s) => a + s.paise, 0);   // rounding fix
    return splits;
  }
}

const STRATEGIES: Record<SplitType, SplitStrategy> = {            // factory map
  EQUAL: new EqualSplit(), EXACT: new ExactSplit(), PERCENT: new PercentSplit(),
};

class ExpenseService {
  private net = new Map<string, number>();                      // + gets back, − owes

  addExpense(payer: string, amountRs: number, users: string[], type: SplitType, values: number[] = []) {
    const total = Math.round(amountRs * 100);
    const splits = STRATEGIES[type].compute(total, users, values);
    this.bump(payer, total);
    for (const s of splits) this.bump(s.user, -s.paise);
    return splits;
  }

  private bump(u: string, p: number) { this.net.set(u, (this.net.get(u) ?? 0) + p); }

  balances() {
    return Object.fromEntries([...this.net].map(([u, p]) => [u, p / 100]));
  }

  // Greedy: biggest debtor pays biggest creditor → at most n-1 transactions
  settlements(): string[] {
    const cred = [...this.net].filter(([, p]) => p > 0).map(([u, p]) => ({ u, p }));
    const debt = [...this.net].filter(([, p]) => p < 0).map(([u, p]) => ({ u, p: -p }));
    const out: string[] = [];
    while (cred.length && debt.length) {
      cred.sort((a, b) => b.p - a.p); debt.sort((a, b) => b.p - a.p);
      const c = cred[0], d = debt[0];
      const x = Math.min(c.p, d.p);
      out.push(`${d.u} pays ${c.u} ₹${(x / 100).toFixed(2)}`);
      c.p -= x; d.p -= x;
      if (!c.p) cred.shift();
      if (!d.p) debt.shift();
    }
    return out;
  }
}

// ---------------- demo ----------------
const s = new ExpenseService();
s.addExpense("Isha", 900, ["Isha", "Riya", "Aman"], "EQUAL");          // dinner
s.addExpense("Riya", 300, ["Isha", "Riya"], "EXACT", [100, 200]);       // cab
s.addExpense("Aman", 1000, ["Isha", "Riya", "Aman"], "PERCENT", [50, 30, 20]); // hotel
console.log(s.balances());   // { Isha: 0, Riya: -500, Aman: 500 }
console.log(s.settlements());
// [ 'Riya pays Aman ₹500.00' ]
// Isha: +900 −300 (dinner) −100 (cab) −500 (hotel) = 0 → already settled!
try { s.addExpense("Isha", 100, ["Isha", "Riya"], "PERCENT", [60, 30]); } catch (e) { console.log((e as Error).message); }
// Percents must add up to 100
```

## Code walkthrough

1. Paise (integers) mein calculation – `0.1 + 0.2` jaise floating bugs nahi.
2. Har split type ek Strategy; `STRATEGIES` map = simple factory. Naya type (SHARES) = nayi class + map entry.
3. Net balance: payer ko +total, har participant ko −share. Positive = paise lene hain.
4. Settlement greedy: sabse bada debtor sabse bade creditor ko – transactions kam.

## Patterns & principles used

| Where | What |
|---|---|
| Split types | Strategy |
| STRATEGIES map | Factory |
| ExpenseService | Facade over balances + strategies |

## Step 6 – Extensions (interviewer poochega)

| Ask | How the design handles it |
|---|---|
| SHARES split (2:1:1) | `ShareSplit` strategy – OCP |
| Groups | `Group` with members + its own ExpenseService/ledger |
| Expense edit/delete | Store expenses; recompute or apply reverse entries (Command-like) |
| Notify on new expense | Observer → email/push |

## Follow-up questions

::: details Minimum transactions exact solve?
General case NP-hard. Greedy kaafi achha hai aur max n−1 transactions deta hai.
:::

::: details Float kyun nahi?
`0.1+0.2 !== 0.3`. Money hamesha smallest unit (paise) integers mein ya decimal library.
:::

::: details Balance per pair (A owes B) chahiye?
`Map<from, Map<to, amount>>` rakho; simplify ke liye net balances use karo.
:::

## Silly doubts (koi sawaal chhota nahi hota)

::: details Equal split mein 1000/3 kaise?
33333 + 33333 + 33334 paise – pehle wale ko extra 1 paisa. Total hamesha exact.
:::
