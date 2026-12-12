# Sequence diagrams

## Kab use karte hain?

Class diagram **structure** dikhata hai (kaun kya hai). Sequence diagram **flow** dikhata hai – ek request aane par kaun kisko **kis order mein** call karta hai.

Interview mein: "Book a ticket" ya "Park a vehicle" ka flow samjhane ke liye.

## Example – Movie ticket booking

```mermaid
sequenceDiagram
  actor User
  participant BC as BookingController
  participant BS as BookingService
  participant SL as SeatLockService
  participant PS as PaymentService
  User->>BC: POST /book (showId, seats)
  BC->>BS: book(userId, showId, seats)
  BS->>SL: lock(seats, 5 min)
  alt seats already locked
    SL-->>BS: false
    BS-->>BC: SeatsUnavailable
    BC-->>User: 409 Conflict
  else locked
    SL-->>BS: true
    BS->>PS: charge(userId, amount)
    PS-->>BS: success
    BS->>SL: confirm(seats)
    BS-->>BC: Booking
    BC-->>User: 201 Created
  end
```

## Symbols

| Symbol | Matlab |
|---|---|
| `actor` | Insaan / external system |
| `participant` | Object / service |
| `->>` solid arrow | Call (request) |
| `-->>` dashed arrow | Return (response) |
| `alt / else` box | if / else |
| `loop` box | repeat |
| `opt` box | optional step |

## Same flow ka code skeleton

```ts
interface SeatLock { lock(seats: number[]): boolean; confirm(seats: number[]): void; }
interface Payment { charge(user: string, amount: number): boolean; }

class BookingService {
  constructor(private locks: SeatLock, private payment: Payment) {}

  book(user: string, seats: number[], price: number): string {
    if (!this.locks.lock(seats)) return "SeatsUnavailable";
    if (!this.payment.charge(user, seats.length * price)) return "PaymentFailed";
    this.locks.confirm(seats);
    return `Booked ${seats.join(",")} for ${user}`;
  }
}

const taken = new Set<number>();
const locks: SeatLock = {
  lock: s => s.every(x => !taken.has(x)) && (s.forEach(x => taken.add(x)), true),
  confirm: () => {},
};
const svc = new BookingService(locks, { charge: () => true });
console.log(svc.book("isha", [4, 5], 200)); // Booked 4,5 for isha
console.log(svc.book("riya", [5, 6], 200)); // SeatsUnavailable
```

## Silly doubts (koi sawaal chhota nahi hota)

::: details Har method call diagram mein dikhana hai?
Nahi. Sirf main flow aur important decisions (alt). Logging, getters chhod do.
:::

::: details Sequence diagram interview mein zaroori hai?
Hamesha nahi. Complex flow (booking, payment, elevator request) mein bol ke ya draw karke dikhao – strong impression padta hai.
:::
