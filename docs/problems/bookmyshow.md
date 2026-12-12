# Movie Ticket Booking (BookMyShow)

<p class="lead">Medium · Patterns: Seat locking (concurrency), State, Strategy (pricing)</p>

::: tip Pehle khud try karo
45 minute ka timer lagao. Requirements padh ke khud diagram aur code banao, phir neeche se milao.
:::

## Problem

Movie booking: cities → theatres → screens → shows. User show choose kare, seats select kare, seats **temporarily lock** hon (payment ke liye), payment success par booking confirm, warna lock expire.

## Step 1 – Requirements

**Functional (must have):**

- Movies, theatres, screens with seat layout, shows
- Show ki available seats dikhana
- Seats lock for N minutes (no double booking)
- Payment success → CONFIRMED; fail/timeout → release
- Seat type pricing (SILVER/GOLD/RECLINER)
- Cancel booking

**Out of scope (bol do):**

- Search UI, offers, food
- Real payment gateway

**Clarifying questions (aur hamara assumption):**

| Question | Assumption |
|---|---|
| Lock kitni der? | 5 minutes |
| Same user extend kar sakta hai? | Nahi, simple |
| Partial seats lock? | All-or-nothing |

## Step 2 – Entities

| Class / type | Responsibility |
|---|---|
| `Movie, Theatre, Screen, Seat` | Catalog |
| `Show` | movie + screen + time; seat states |
| `SeatLockProvider` | lock/unlock/validate with expiry |
| `PricingStrategy` | price per seat type/time |
| `Booking` | status HELD → CONFIRMED / EXPIRED / CANCELLED |
| `BookingService` | orchestration |

## Step 3 – Class diagram

```mermaid
classDiagram
  class BookingService {
    +hold(user, showId, seatIds) Booking
    +confirm(bookingId, paymentOk boolean) Booking
    +cancel(bookingId) void
  }
  class Show {
    +id string
    +movie string
    +start Date
    -booked Set
  }
  class Seat {
    +id string
    +type SeatType
  }
  class SeatLockProvider {
    <<interface>>
    +lock(showId, seats, user) boolean
    +unlock(showId, seats, user) void
    +isLockedBy(showId, seat, user) boolean
  }
  class InMemorySeatLock
  class PricingStrategy {
    <<interface>>
    +price(seat Seat, show Show) number
  }
  class Booking {
    +id string
    +status BookingStatus
    +amount number
  }
  BookingService --> SeatLockProvider
  BookingService --> PricingStrategy
  BookingService o-- Booking
  Booking --> Show
  Show --> Seat
  SeatLockProvider <|.. InMemorySeatLock
```

## Sequence – hold & confirm

```mermaid
sequenceDiagram
  actor U as User
  participant B as BookingService
  participant L as SeatLock
  U->>B: hold(show, [A1, A2])
  B->>L: lock(show, seats, user, 5 min)
  alt any seat booked or locked
    L-->>B: false
    B-->>U: SeatsUnavailable
  else
    L-->>B: true
    B-->>U: Booking HELD + amount
    U->>B: confirm(bookingId, paymentOk)
    B->>L: still locked by user?
    B-->>U: CONFIRMED (seats marked booked)
  end
```

## Step 4 & 5 – Code (TypeScript)

```ts
type SeatType = "SILVER" | "GOLD" | "RECLINER";
type BookingStatus = "HELD" | "CONFIRMED" | "EXPIRED" | "CANCELLED";

interface Seat { id: string; type: SeatType; }
class Show {
  readonly booked = new Set<string>();
  constructor(public readonly id: string, public readonly movie: string,
              public readonly start: Date, public readonly seats: Map<string, Seat>) {}
}

interface SeatLockProvider {
  lock(showId: string, seats: string[], user: string): boolean;
  unlock(showId: string, seats: string[], user: string): void;
  isLockedBy(showId: string, seat: string, user: string): boolean;
}

class InMemorySeatLock implements SeatLockProvider {
  private locks = new Map<string, { user: string; until: number }>();
  constructor(private ttlMs: number, private now: () => number) {}
  private key = (s: string, seat: string) => `${s}:${seat}`;
  private active(k: string) {
    const l = this.locks.get(k);
    if (l && l.until <= this.now()) { this.locks.delete(k); return undefined; }   // expired
    return l;
  }
  lock(showId: string, seats: string[], user: string) {
    if (seats.some(s => { const l = this.active(this.key(showId, s)); return l && l.user !== user; })) return false;
    seats.forEach(s => this.locks.set(this.key(showId, s), { user, until: this.now() + this.ttlMs }));
    return true;                                  // all-or-nothing, no await in between → atomic in JS
  }
  unlock(showId: string, seats: string[], user: string) {
    seats.forEach(s => { if (this.active(this.key(showId, s))?.user === user) this.locks.delete(this.key(showId, s)); });
  }
  isLockedBy(showId: string, seat: string, user: string) {
    return this.active(this.key(showId, seat))?.user === user;
  }
}

interface PricingStrategy { price(seat: Seat, show: Show): number; }
class StandardPricing implements PricingStrategy {
  private base: Record<SeatType, number> = { SILVER: 150, GOLD: 250, RECLINER: 450 };
  price(seat: Seat, show: Show) {
    const evening = show.start.getHours() >= 18 ? 1.2 : 1;
    return Math.round(this.base[seat.type] * evening);
  }
}

class Booking {
  status: BookingStatus = "HELD";
  constructor(public readonly id: string, public readonly user: string, public readonly show: Show,
              public readonly seatIds: string[], public readonly amount: number) {}
}

class BookingService {
  private bookings = new Map<string, Booking>();
  private seq = 0;
  constructor(private shows: Map<string, Show>, private locks: SeatLockProvider, private pricing: PricingStrategy) {}

  available(showId: string) {
    const show = this.shows.get(showId)!;
    return [...show.seats.keys()].filter(id => !show.booked.has(id));
  }

  hold(user: string, showId: string, seatIds: string[]): Booking {
    const show = this.shows.get(showId);
    if (!show) throw new Error("No such show");
    if (seatIds.some(id => !show.seats.has(id) || show.booked.has(id))) throw new Error("Seat not available");
    if (!this.locks.lock(showId, seatIds, user)) throw new Error("Seats are being booked by someone else");
    const amount = seatIds.reduce((sum, id) => sum + this.pricing.price(show.seats.get(id)!, show), 0);
    const b = new Booking(`BK${++this.seq}`, user, show, seatIds, amount);
    this.bookings.set(b.id, b);
    return b;
  }

  confirm(bookingId: string, paymentOk: boolean): Booking {
    const b = this.bookings.get(bookingId)!;
    if (b.status !== "HELD") throw new Error(`Booking is ${b.status}`);
    const stillMine = b.seatIds.every(s => this.locks.isLockedBy(b.show.id, s, b.user));
    if (!stillMine) { b.status = "EXPIRED"; return b; }
    if (!paymentOk) {
      this.locks.unlock(b.show.id, b.seatIds, b.user);
      b.status = "CANCELLED";
      return b;
    }
    b.seatIds.forEach(s => b.show.booked.add(s));
    this.locks.unlock(b.show.id, b.seatIds, b.user);
    b.status = "CONFIRMED";
    return b;
  }
}

// ---------------- demo ----------------
let clock = 0;
const seats = new Map<string, Seat>([
  ["A1", { id: "A1", type: "SILVER" }], ["A2", { id: "A2", type: "SILVER" }], ["R1", { id: "R1", type: "RECLINER" }],
]);
const show = new Show("S1", "Jawan", new Date("2026-02-01T19:00"), seats);
const svc = new BookingService(new Map([["S1", show]]), new InMemorySeatLock(5 * 60_000, () => clock), new StandardPricing());

const b1 = svc.hold("isha", "S1", ["A1", "R1"]);
console.log(b1.amount);                                 // (150 + 450) × 1.2 = 720
try { svc.hold("riya", "S1", ["R1"]); } catch (e) { console.log((e as Error).message); }
// Seats are being booked by someone else
console.log(svc.confirm(b1.id, true).status);           // CONFIRMED
console.log(svc.available("S1"));                       // [ 'A2' ]

const b2 = svc.hold("riya", "S1", ["A2"]);
clock += 6 * 60_000;                                    // riya took 6 minutes to pay
console.log(svc.confirm(b2.id, true).status);           // EXPIRED
console.log(svc.hold("aman", "S1", ["A2"]).status);     // HELD  (lock expired, seat free again)
```

## Code walkthrough

1. Seat lock separate provider ke peeche – in-memory abhi, production mein Redis (`SET key NX PX 300000`).
2. `lock` all-or-nothing aur beech mein koi `await` nahi → JS mein atomic; do log same seat nahi le sakte.
3. Expiry lazy check hoti hai (`active()`), clock inject kiya – test mein time aage badha sakte ho.
4. Booking status enum: HELD → CONFIRMED / EXPIRED / CANCELLED; confirm pehle verify karta hai lock abhi bhi user ka hai.
5. PricingStrategy – evening surcharge, weekend, dynamic pricing plug ho sakti hai.

## Patterns & principles used

| Where | What |
|---|---|
| SeatLockProvider | Strategy/DIP (in-memory vs Redis) |
| PricingStrategy | Strategy |
| Booking status | State machine |
| BookingService | Facade |

## Step 6 – Extensions (interviewer poochega)

| Ask | How the design handles it |
|---|---|
| Multiple servers | Redis lock / DB unique (show_id, seat_id) on booked table + transaction |
| Coupons | Decorator on PricingStrategy or separate DiscountStrategy chain |
| Waitlist for sold-out shows | Observer: seat released → notify waitlist |

## Follow-up questions

::: details Double booking kaise rokoge multi-server mein?
Seat lock Redis mein atomic SET NX with TTL; final confirm par DB unique constraint – do layers of safety.
:::

::: details Lock expire background job se ya lazy?
Dono. Lazy check correctness deta hai; background cleanup memory free karta hai aur UI ko update.
:::

::: details Payment success aaya par lock expire ho chuka?
Booking EXPIRED + refund trigger (payment service ka refund). Isliye confirm se pehle lock verify.
:::
