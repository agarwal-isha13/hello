# Concurrency in JS: races, locks, idempotency

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Do requests same seat book karein"] --> B["Dono check karte hain: seat free? ✓"]
  B --> C["Dono await (DB / payment)"]
  C --> D["Dono seat book kar dete hain ❌ double booking"]
  D --> E["Fix: lock / atomic check-and-set / DB constraint"]
```

## "JS single-threaded hai, toh race condition kaise?"

Code ek time par ek line chalata hai, **par `await` par ruk jaata hai** aur beech mein doosri request ka code chal jaata hai. Check aur update ke beech `await` = race condition ka darwaza.

## Bug dekho

```ts
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

class SeatServiceBuggy {
  private booked = new Set<number>();
  async book(user: string, seat: number) {
    if (this.booked.has(seat)) return `${user}: seat ${seat} taken`;
    await sleep(10);                       // payment / DB call
    this.booked.add(seat);
    return `${user}: booked seat ${seat}`;
  }
}

async function demo() {
  const s = new SeatServiceBuggy();
  console.log(await Promise.all([s.book("Isha", 7), s.book("Riya", 7)]));
}
demo();
// [ 'Isha: booked seat 7', 'Riya: booked seat 7' ]   ← double booking!
```

## Fix 1 – check-and-set bina await ke (atomic in JS)

```ts
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

class SeatService {
  private held = new Map<number, string>();
  async book(user: string, seat: number) {
    if (this.held.has(seat)) return `${user}: seat ${seat} taken`;
    this.held.set(seat, user);             // claim BEFORE any await
    try {
      await wait(10);                       // payment
      return `${user}: booked seat ${seat}`;
    } catch {
      this.held.delete(seat);               // release on failure
      return `${user}: payment failed`;
    }
  }
}

(async () => {
  const s = new SeatService();
  console.log(await Promise.all([s.book("Isha", 7), s.book("Riya", 7)]));
})();
// [ 'Isha: booked seat 7', 'Riya: seat 7 taken' ]
```

## Fix 2 – async mutex (lock) per key

```ts
class KeyedMutex {
  private tails = new Map<string, Promise<void>>();

  async run<T>(key: string, fn: () => Promise<T>): Promise<T> {
    const prev = this.tails.get(key) ?? Promise.resolve();
    let release!: () => void;
    const mine = new Promise<void>(r => (release = r));
    const chain = prev.then(() => mine);
    this.tails.set(key, chain);
    await prev;                              // wait for earlier holders
    try { return await fn(); }
    finally {
      release();
      if (this.tails.get(key) === chain) this.tails.delete(key);   // cleanup
    }
  }
}

const pause = (ms: number) => new Promise(r => setTimeout(r, ms));
let balance = 100;
const lock = new KeyedMutex();

async function withdraw(who: string, amt: number) {
  return lock.run("acc-1", async () => {
    const current = balance;
    await pause(5);                          // DB read/write gap
    if (current < amt) return `${who}: declined`;
    balance = current - amt;
    return `${who}: ok, left ${balance}`;
  });
}

(async () => {
  console.log(await Promise.all([withdraw("A", 70), withdraw("B", 70)]));
})();
// [ 'A: ok, left 30', 'B: declined' ]
```

> Ye lock **ek Node process** ke andar kaam karta hai. Multiple servers ho toh **database transaction / row lock**, unique constraint, ya **Redis lock** chahiye.

## Idempotency – same request do baar aaye toh?

User ne "Pay" do baar daba diya, ya network retry hua. Har request ke saath ek **idempotency key** bhejo; server pehla result yaad rakhe.

```ts
class PaymentService {
  private results = new Map<string, string>();
  private counter = 0;

  pay(idempotencyKey: string, amount: number) {
    const seen = this.results.get(idempotencyKey);
    if (seen) return seen;                         // same answer, no double charge
    const receipt = `txn-${++this.counter} ₹${amount}`;
    this.results.set(idempotencyKey, receipt);
    return receipt;
  }
}

const ps = new PaymentService();
console.log(ps.pay("order-42", 500));  // txn-1 ₹500
console.log(ps.pay("order-42", 500));  // txn-1 ₹500  (retry – not charged again)
console.log(ps.pay("order-43", 200));  // txn-2 ₹200
```

## Cheat sheet

| Problem | Single process | Multiple servers |
|---|---|---|
| Double booking | Claim before await, mutex | DB unique constraint, `SELECT … FOR UPDATE`, Redis lock |
| Lost update (balance) | Mutex per account | DB transaction, optimistic locking (version column) |
| Duplicate request | Idempotency map | Idempotency key table / Redis with TTL |

## Silly doubts (koi sawaal chhota nahi hota)

::: details Promise.all parallel threads chalata hai?
Nahi. Ek hi thread, par sab promises ek saath 'waiting' mein hote hain. Jo pehle ready, uska code pehle.
:::

::: details Optimistic locking kya hai?
Row mein `version` column. Update tabhi karo jab version wahi ho jo padha tha (`WHERE id=? AND version=?`). Fail hua toh kisi ne beech mein badla – retry.
:::

::: details Interview mein Java jaisa synchronized poochein toh?
Bolo: JS mein threads share memory nahi karte, par await ke beech interleaving hoti hai; isliye async mutex ya DB-level locking use karte hain.
:::

## Quick quiz

1. JS mein race condition kahan se aati hai?  
   **A.** Multiple threads · **B.** await ke beech interleaving · **C.** Closures · **D.** Classes
2. Double-click se double payment rokne ka tareeka?  
   **A.** Faster server · **B.** Idempotency key · **C.** Bigger timeout · **D.** Singleton

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
