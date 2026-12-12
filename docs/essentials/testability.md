# Designing for testability

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Class test karni hai"] --> B{"Andar new DB / new Date / Math.random / fetch?"}
  B -- yes --> C["Inject karo (DI) – interface ke through"]
  B -- no --> D{"Pure logic alag hai side-effects se?"}
  D -- no --> E["Calculation ko pure function mein nikaalo"]
  D -- yes --> F["Easy to test ✓"]
  C --> F
  E --> F
```

## Testable design ke 4 rules

1. **Dependencies inject karo** – DB, clock, random, HTTP.
2. **Pure logic alag** – calculation functions jinke input → output fixed.
3. **Chhoti classes** (SRP) – ek cheez test karo.
4. **Global state se bachao** – singletons tests ko jodte hain.

## Example – late fee calculator

```ts
// ❌ Hard to test: hidden time + hidden DB
// class LibraryBad { returnBook(id: string) { const now = new Date(); const book = db.find(id); ... } }

// ✅ Testable
interface Clock { now(): Date; }
interface LoanRepo { dueDate(loanId: string): Date; }

export function lateFee(due: Date, returned: Date, perDay = 10): number {   // pure
  const days = Math.ceil((returned.getTime() - due.getTime()) / 86_400_000);
  return days > 0 ? days * perDay : 0;
}

class LibraryService {
  constructor(private clock: Clock, private loans: LoanRepo) {}
  returnBook(loanId: string) {
    return lateFee(this.loans.dueDate(loanId), this.clock.now());
  }
}

// ---- tests (no framework needed to understand) ----
const assertEq = (a: unknown, b: unknown, msg: string) =>
  console.log(a === b ? `✅ ${msg}` : `❌ ${msg}: got ${a}, want ${b}`);

const due = new Date("2026-01-10");
assertEq(lateFee(due, new Date("2026-01-09")), 0, "early return is free");
assertEq(lateFee(due, new Date("2026-01-13")), 30, "3 days late = 30");

const svc = new LibraryService(
  { now: () => new Date("2026-01-12") },          // fake clock
  { dueDate: () => due },                         // fake repo
);
assertEq(svc.returnBook("L1"), 20, "service uses clock + repo");
// ✅ early return is free
// ✅ 3 days late = 30
// ✅ service uses clock + repo
```

## Test doubles – naam yaad rakho

| Naam | Kya hai |
|---|---|
| **Stub** | Fixed answer deta hai (`{ now: () => date }`) |
| **Fake** | Simple working version (InMemoryRepository) |
| **Mock** | Check karta hai ki call hua ya nahi (`expect(mailer.send).toHaveBeenCalled()`) |
| **Spy** | Asli function wrap karke calls record karta hai |

Interview mein bolo: *"Maine Clock aur Repository inject kiye hain taaki unit tests mein fake de sakun."* – instant plus point.

## Silly doubts (koi sawaal chhota nahi hota)

::: details Jest/Vitest seekhna zaroori hai LLD ke liye?
Interview mein usually tests nahi likhwate, par 'ye kaise test karoge?' poochte hain. Answer: DI + fakes.
:::

::: details Private methods kaise test karun?
Mat karo. Public behaviour test karo. Private logic bahut bada hai toh alag class/function mein nikaalo.
:::

## Quick quiz

1. `new Date()` class ke andar ho toh test mein problem?  
   **A.** Koi nahi · **B.** Time control nahi kar sakte · **C.** Slow · **D.** Type error
2. InMemoryRepository kis type ka test double hai?  
   **A.** Mock · **B.** Fake · **C.** Spy · **D.** Stub

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
