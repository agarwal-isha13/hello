# Library Management

<p class="lead">Medium · Patterns: Repository, Strategy (fine), Observer (reservation)</p>

::: tip Pehle khud try karo
45 minute ka timer lagao. Requirements padh ke khud diagram aur code banao, phir neeche se milao.
:::

## Problem

Library system: books ki kai copies, members issue/return karte hain, max issue limit, late fine, aur reserve (copy available hone par notify).

## Step 1 – Requirements

**Functional (must have):**

- Book (ISBN, title) aur BookCopy (barcode) alag
- Member max 3 books, 14 days loan
- Issue / return
- Late fine per day (rule swappable)
- Reserve: available hote hi pehle reserver ko notify + hold
- Search by title

**Out of scope (bol do):**

- Payments, UI, barcode scanners

**Clarifying questions (aur hamara assumption):**

| Question | Assumption |
|---|---|
| Reservation queue? | FIFO per ISBN |
| Hold kitni der? | Simple: next return par us member ke liye hold |

## Step 2 – Entities

| Class / type | Responsibility |
|---|---|
| `Book` | isbn, title, author |
| `BookCopy` | barcode, isbn, status |
| `Member` | id, name, active loans |
| `Loan` | copy, member, issued, due |
| `FinePolicy` | Strategy |
| `Notifier` | interface for reservation alert |
| `Library` | issue, return, reserve, search |

## Step 3 – Class diagram

```mermaid
classDiagram
  class Library {
    -books Map
    -copies Map
    -loans Map
    -reservations Map
    +issue(memberId, barcode, at) Loan
    +returnCopy(barcode, at) number
    +reserve(memberId, isbn) void
    +search(q string) Book[]
  }
  class Book {
    +isbn string
    +title string
  }
  class BookCopy {
    +barcode string
    +isbn string
    +status CopyStatus
    +heldFor string
  }
  class Member {
    +id string
    +loans number
  }
  class Loan {
    +due Date
  }
  class FinePolicy {
    <<interface>>
    +fine(loan Loan, returned Date) number
  }
  class Notifier {
    <<interface>>
    +notify(memberId string, msg string) void
  }
  Library o-- Book
  Book "1" o-- "*" BookCopy
  Library o-- Member
  Loan --> BookCopy
  Loan --> Member
  Library --> FinePolicy
  Library --> Notifier
```

## Step 4 & 5 – Code (TypeScript)

```ts
type CopyStatus = "AVAILABLE" | "ISSUED" | "ON_HOLD";

interface Book { isbn: string; title: string; author: string; }
class BookCopy {
  status: CopyStatus = "AVAILABLE";
  heldFor: string | null = null;
  constructor(public readonly barcode: string, public readonly isbn: string) {}
}
class Member { loans = 0; constructor(public readonly id: string, public readonly name: string) {} }
interface Loan { copy: BookCopy; member: Member; issued: Date; due: Date; }

interface FinePolicy { fine(loan: Loan, returned: Date): number; }
class PerDayFine implements FinePolicy {
  constructor(private perDay = 10) {}
  fine(l: Loan, r: Date) {
    const days = Math.ceil((r.getTime() - l.due.getTime()) / 86_400_000);
    return Math.max(0, days) * this.perDay;
  }
}
interface Notifier { notify(memberId: string, msg: string): void; }

const MAX_LOANS = 3, LOAN_DAYS = 14;

class Library {
  private books = new Map<string, Book>();
  private copies = new Map<string, BookCopy>();
  private members = new Map<string, Member>();
  private loans = new Map<string, Loan>();             // by barcode
  private reservations = new Map<string, string[]>();  // isbn → member queue

  constructor(private finePolicy: FinePolicy, private notifier: Notifier) {}

  addBook(b: Book, barcodes: string[]) {
    this.books.set(b.isbn, b);
    barcodes.forEach(bc => this.copies.set(bc, new BookCopy(bc, b.isbn)));
  }
  addMember(m: Member) { this.members.set(m.id, m); }

  search(q: string) {
    return [...this.books.values()].filter(b => b.title.toLowerCase().includes(q.toLowerCase()));
  }

  issue(memberId: string, barcode: string, at = new Date()): Loan {
    const m = this.members.get(memberId), c = this.copies.get(barcode);
    if (!m || !c) throw new Error("Unknown member or copy");
    if (m.loans >= MAX_LOANS) throw new Error(`${m.name} already has ${MAX_LOANS} books`);
    if (c.status === "ISSUED") throw new Error("Copy already issued");
    if (c.status === "ON_HOLD" && c.heldFor !== memberId) throw new Error("Copy on hold for someone else");
    c.status = "ISSUED"; c.heldFor = null; m.loans++;
    const loan = { copy: c, member: m, issued: at, due: new Date(at.getTime() + LOAN_DAYS * 86_400_000) };
    this.loans.set(barcode, loan);
    return loan;
  }

  returnCopy(barcode: string, at = new Date()): number {
    const loan = this.loans.get(barcode);
    if (!loan) throw new Error("Not issued");
    this.loans.delete(barcode);
    loan.member.loans--;
    const fine = this.finePolicy.fine(loan, at);
    const queue = this.reservations.get(loan.copy.isbn) ?? [];
    const next = queue.shift();
    if (next) {
      loan.copy.status = "ON_HOLD"; loan.copy.heldFor = next;
      this.notifier.notify(next, `"${this.books.get(loan.copy.isbn)!.title}" is ready for pickup`);
    } else loan.copy.status = "AVAILABLE";
    return fine;
  }

  reserve(memberId: string, isbn: string) {
    const q = this.reservations.get(isbn) ?? [];
    if (!q.includes(memberId)) q.push(memberId);
    this.reservations.set(isbn, q);
  }
}

// ---------------- demo ----------------
const lib = new Library(new PerDayFine(10), { notify: (m, msg) => console.log(`🔔 to ${m}: ${msg}`) });
lib.addBook({ isbn: "111", title: "Clean Code", author: "Robert Martin" }, ["CC-1"]);
lib.addMember(new Member("m1", "Isha"));
lib.addMember(new Member("m2", "Riya"));

const loan = lib.issue("m1", "CC-1", new Date("2026-01-01"));
console.log(loan.due.toISOString().slice(0, 10));                      // 2026-01-15
try { lib.issue("m2", "CC-1"); } catch (e) { console.log((e as Error).message); } // Copy already issued
lib.reserve("m2", "111");
console.log(lib.returnCopy("CC-1", new Date("2026-01-18")));
// 🔔 to m2: "Clean Code" is ready for pickup
// 30
try { lib.issue("m1", "CC-1"); } catch (e) { console.log((e as Error).message); } // Copy on hold for someone else
console.log(lib.issue("m2", "CC-1").member.name);                       // Riya
console.log(lib.search("clean").length);                                // 1
```

## Code walkthrough

1. Book (title info) aur BookCopy (physical copy) alag – ek book ki kai copies.
2. Copy status enum: AVAILABLE / ISSUED / ON_HOLD – invalid issue clear errors ke saath.
3. Fine rule Strategy (PerDayFine) – members ke type ke hisaab se alag policy plug kar sakte ho.
4. Reservation FIFO queue per ISBN; return par next member ke liye hold + Notifier (Observer/DI).

## Patterns & principles used

| Where | What |
|---|---|
| FinePolicy | Strategy |
| Notifier | Observer / DI |
| Book vs BookCopy | Correct modelling (aggregation) |
| Library | Service/Facade |

## Step 6 – Extensions (interviewer poochega)

| Ask | How the design handles it |
|---|---|
| Premium members: 5 books, no fine | MemberType → `LoanPolicy` (max loans, days) + `FinePolicy` per type |
| Hold expiry (2 days) | `holdUntil` on copy; scheduled job releases to next in queue |
| Search by author/ISBN | `SearchStrategy` or indexes `Map<author, Book[]>` |

## Follow-up questions

::: details Book aur BookCopy alag kyun?
Title/author ek baar store; inventory aur status har physical copy ka alag. Ye LLD interview ka classic check hai.
:::

::: details Data kahan store?
Interview mein Maps. Real mein repositories (BookRepository) – Library unhe inject karegi.
:::
