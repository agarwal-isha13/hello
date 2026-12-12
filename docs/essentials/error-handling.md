# Error handling design

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Kuch galat hua"] --> B{"Caller isse expect karta hai? (seat taken, insufficient balance)"}
  B -- yes --> C["Domain error / Result type – handle karo"]
  B -- no --> D{"Programming bug ya system failure?"}
  D -- bug --> E["Throw – fail fast, fix code"]
  D -- "network / DB down" --> F["Retry / fallback / log + generic error"]
```

## Do tarah ki errors

| Type | Example | Kya karein |
|---|---|---|
| **Expected (domain)** | Seat already booked, insufficient balance, invalid OTP | Clear error type, user ko message |
| **Unexpected** | null bug, DB down, network timeout | Log, retry/fallback, generic message |

## Custom error classes

```ts
class DomainError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = new.target.name;
  }
}
class InsufficientBalanceError extends DomainError {
  constructor(public needed: number, public available: number) {
    super(`Need ₹${needed}, have ₹${available}`, "INSUFFICIENT_BALANCE");
  }
}
class AccountLockedError extends DomainError {
  constructor() { super("Account is locked", "ACCOUNT_LOCKED"); }
}

class Account {
  constructor(private balance: number, private locked = false) {}
  withdraw(amount: number) {
    if (this.locked) throw new AccountLockedError();
    if (amount > this.balance) throw new InsufficientBalanceError(amount, this.balance);
    this.balance -= amount;
    return this.balance;
  }
}

function atm(acc: Account, amount: number) {
  try {
    return `Collect cash. Balance ₹${acc.withdraw(amount)}`;
  } catch (e) {
    if (e instanceof InsufficientBalanceError) return `❌ ${e.message}`;
    if (e instanceof DomainError) return `❌ ${e.code}`;
    return "Something went wrong, try later";   // unexpected
  }
}

console.log(atm(new Account(1000), 400));        // Collect cash. Balance ₹600
console.log(atm(new Account(1000), 5000));       // ❌ Need ₹5000, have ₹1000
console.log(atm(new Account(1000, true), 100));  // ❌ ACCOUNT_LOCKED
```

## Result type – errors ko value ki tarah return karo

```ts
type Result<T, E = string> = { ok: true; value: T } | { ok: false; error: E };

function parseAge(input: string): Result<number> {
  const n = Number(input);
  if (!Number.isInteger(n)) return { ok: false, error: "Not a number" };
  if (n < 0 || n > 130) return { ok: false, error: "Out of range" };
  return { ok: true, value: n };
}

for (const s of ["25", "abc", "200"]) {
  const r = parseAge(s);
  console.log(r.ok ? `age ${r.value}` : `error: ${r.error}`);
}
// age 25
// error: Not a number
// error: Out of range
```

TypeScript `r.ok` check ke baad hi `r.value` use karne deta hai – error handle karna bhoolna mushkil.

## Rules of thumb

1. **Validate at the boundary** (API/controller mein input check), andar ka code clean rakho.
2. **Fail fast** – galat state mein aage mat badho.
3. Errors ko **swallow mat karo** (`catch {}` khaali) – kam se kam log karo.
4. User ko **safe message**, logs mein **full detail** (stack, ids).
5. **Retry sirf idempotent kaam** ko (GET, safe payments with idempotency key).

## Silly doubts (koi sawaal chhota nahi hota)

::: details Throw karun ya Result return karun?
Expected business outcomes ke liye Result ya specific error class – dono chalte hain, team consistent rahe. Bugs ke liye throw.
:::

::: details new.target.name kya hai?
Jo class `new` hui uska naam – isse har subclass ka `error.name` sahi aata hai bina har jagah likhe.
:::

::: details Async errors?
`async` function mein throw = rejected promise. `try { await x() } catch {}` se pakdo; Express mein error middleware.
:::

## Quick quiz

1. Seat already booked kis type ki error hai?  
   **A.** Bug · **B.** Expected domain error · **C.** Network · **D.** Syntax
2. Khaali `catch {}` mein kya problem?  
   **A.** Slow · **B.** Error chhup jaati hai · **C.** Syntax error · **D.** Kuch nahi

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
