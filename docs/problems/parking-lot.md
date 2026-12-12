# Parking Lot

<p class="lead">Easy · Patterns: Strategy, Factory, Composition</p>

::: tip Pehle khud try karo
45 minute ka timer lagao. Requirements padh ke khud diagram aur code banao, phir neeche se milao.
:::

## Problem

Ek multi-floor parking lot design karo. Vehicles (bike, car, truck) aate hain, unhe sahi size ka spot milta hai, ticket milta hai, aur nikalte waqt time ke hisaab se fee lagti hai.

## Step 1 – Requirements

**Functional (must have):**

- Multiple floors, har floor par alag size ke spots (SMALL, MEDIUM, LARGE)
- Bike → SMALL, Car → MEDIUM, Truck → LARGE (bada spot chhoti gaadi ko de sakte hain)
- Park karne par ticket (entry time ke saath)
- Unpark par fee calculate, spot free
- Pricing rule badalna aasaan ho (hourly, weekend)
- Kitne spots free hain dikhana

**Out of scope (bol do):**

- Payment gateway, cameras, UI
- Reservations (extension mein)

**Clarifying questions (aur hamara assumption):**

| Question | Assumption |
|---|---|
| Car agar MEDIUM full ho toh LARGE mein park ho sakti hai? | Haan – nearest bada spot |
| Fee kaise? | Hourly per vehicle type, partial hour = full hour |
| Multiple entry gates? | Haan, par core design single process; concurrency follow-up mein |
| Lost ticket? | Out of scope |

## Step 2 – Entities

| Class / type | Responsibility |
|---|---|
| `VehicleType / SpotSize` | Enums |
| `Vehicle` | number + type |
| `ParkingSpot` | id, size, current vehicle; canFit(), park(), free() |
| `Floor` | spots ka collection; findSpot(vehicle) |
| `Ticket` | id, vehicle, spot, entry time |
| `FeeStrategy` | interface – fee(ticket, exitTime) |
| `ParkingLot` | floors + active tickets; park(), unpark(), availability() |

## Step 3 – Class diagram

```mermaid
classDiagram
  class ParkingLot {
    -floors Floor[]
    -active Map
    -fee FeeStrategy
    +park(v Vehicle) Ticket
    +unpark(ticketId string, exit Date) number
    +availability() Record
  }
  class Floor {
    +level number
    -spots ParkingSpot[]
    +findSpot(v Vehicle) ParkingSpot
  }
  class ParkingSpot {
    +id string
    +size SpotSize
    -vehicle Vehicle
    +canFit(v Vehicle) boolean
    +park(v Vehicle) void
    +free() void
  }
  class Vehicle {
    +plate string
    +type VehicleType
  }
  class Ticket {
    +id string
    +entry Date
  }
  class FeeStrategy {
    <<interface>>
    +fee(t Ticket, exit Date) number
  }
  ParkingLot "1" *-- "1..*" Floor
  Floor "1" *-- "*" ParkingSpot
  ParkingSpot --> "0..1" Vehicle
  ParkingLot o-- Ticket
  Ticket --> Vehicle
  Ticket --> ParkingSpot
  ParkingLot --> FeeStrategy
  FeeStrategy <|.. HourlyFee
  FeeStrategy <|.. WeekendFee
```

## Flow – park()

```mermaid
flowchart TD
  A["park(vehicle)"] --> B["for each floor (lowest first)"]
  B --> C{"floor.findSpot(vehicle)?"}
  C -- no --> B
  C -- yes --> D["spot.park(vehicle)"]
  D --> E["create Ticket, store in active map"]
  B -- "no floor has space" --> F["throw ParkingFullError"]
```

## Step 4 & 5 – Code (TypeScript)

```ts
type VehicleType = "BIKE" | "CAR" | "TRUCK";
type SpotSize = "SMALL" | "MEDIUM" | "LARGE";

const SIZE_RANK: Record<SpotSize, number> = { SMALL: 1, MEDIUM: 2, LARGE: 3 };
const NEEDS: Record<VehicleType, SpotSize> = { BIKE: "SMALL", CAR: "MEDIUM", TRUCK: "LARGE" };

class Vehicle {
  constructor(public readonly plate: string, public readonly type: VehicleType) {}
}

class ParkingSpot {
  private vehicle: Vehicle | null = null;
  constructor(public readonly id: string, public readonly size: SpotSize) {}

  isFree() { return this.vehicle === null; }
  canFit(v: Vehicle) { return this.isFree() && SIZE_RANK[this.size] >= SIZE_RANK[NEEDS[v.type]]; }
  park(v: Vehicle) {
    if (!this.canFit(v)) throw new Error(`Spot ${this.id} cannot fit ${v.plate}`);
    this.vehicle = v;
  }
  free() { this.vehicle = null; }
}

class Floor {
  constructor(public readonly level: number, private spots: ParkingSpot[]) {}

  findSpot(v: Vehicle): ParkingSpot | undefined {
    // best fit: smallest spot that fits
    return this.spots
      .filter(s => s.canFit(v))
      .sort((a, b) => SIZE_RANK[a.size] - SIZE_RANK[b.size])[0];
  }
  freeCount(size: SpotSize) { return this.spots.filter(s => s.size === size && s.isFree()).length; }
}

class Ticket {
  constructor(
    public readonly id: string,
    public readonly vehicle: Vehicle,
    public readonly spot: ParkingSpot,
    public readonly entry: Date,
  ) {}
}

interface FeeStrategy { fee(t: Ticket, exit: Date): number; }

const RATE: Record<VehicleType, number> = { BIKE: 10, CAR: 30, TRUCK: 60 };
const hoursBetween = (a: Date, b: Date) => Math.max(1, Math.ceil((b.getTime() - a.getTime()) / 3_600_000));

class HourlyFee implements FeeStrategy {
  fee(t: Ticket, exit: Date) { return hoursBetween(t.entry, exit) * RATE[t.vehicle.type]; }
}
class WeekendFee implements FeeStrategy {
  constructor(private base: FeeStrategy = new HourlyFee()) {}
  fee(t: Ticket, exit: Date) {
    const day = exit.getDay();
    const extra = day === 0 || day === 6 ? 1.5 : 1;
    return Math.round(this.base.fee(t, exit) * extra);
  }
}

class ParkingFullError extends Error {}

class ParkingLot {
  private active = new Map<string, Ticket>();
  private seq = 0;

  constructor(private floors: Floor[], private feeStrategy: FeeStrategy) {}

  setFeeStrategy(s: FeeStrategy) { this.feeStrategy = s; }

  park(v: Vehicle, at = new Date()): Ticket {
    for (const floor of this.floors) {
      const spot = floor.findSpot(v);
      if (spot) {
        spot.park(v);
        const t = new Ticket(`T${++this.seq}`, v, spot, at);
        this.active.set(t.id, t);
        return t;
      }
    }
    throw new ParkingFullError(`No spot for ${v.type} ${v.plate}`);
  }

  unpark(ticketId: string, exit = new Date()): number {
    const t = this.active.get(ticketId);
    if (!t) throw new Error(`Invalid ticket ${ticketId}`);
    const amount = this.feeStrategy.fee(t, exit);
    t.spot.free();
    this.active.delete(ticketId);
    return amount;
  }

  availability() {
    const sizes: SpotSize[] = ["SMALL", "MEDIUM", "LARGE"];
    return Object.fromEntries(sizes.map(s => [s, this.floors.reduce((n, f) => n + f.freeCount(s), 0)]));
  }
}

// ---------------- demo ----------------
const lot = new ParkingLot(
  [
    new Floor(0, [new ParkingSpot("0-S1", "SMALL"), new ParkingSpot("0-M1", "MEDIUM")]),
    new Floor(1, [new ParkingSpot("1-M1", "MEDIUM"), new ParkingSpot("1-L1", "LARGE")]),
  ],
  new HourlyFee(),
);

const t1 = lot.park(new Vehicle("DL-1", "CAR"), new Date("2026-03-02T10:00"));    // Monday
const t2 = lot.park(new Vehicle("DL-2", "CAR"), new Date("2026-03-02T10:05"));
const t3 = lot.park(new Vehicle("DL-3", "BIKE"), new Date("2026-03-02T10:10"));
console.log(t1.spot.id, t2.spot.id, t3.spot.id);   // 0-M1 1-M1 0-S1
console.log(lot.availability());                    // { SMALL: 0, MEDIUM: 0, LARGE: 1 }

const t4 = lot.park(new Vehicle("DL-4", "CAR"));   // MEDIUM full → LARGE
console.log(t4.spot.id);                            // 1-L1
try { lot.park(new Vehicle("HR-9", "TRUCK")); } catch (e) { console.log((e as Error).message); }
// No spot for TRUCK HR-9

console.log(lot.unpark(t1.id, new Date("2026-03-02T12:30"))); // 3 hours × 30 = 90
lot.setFeeStrategy(new WeekendFee());
console.log(lot.unpark(t3.id, new Date("2026-03-07T10:40")));  // Saturday: 121h × 10 × 1.5 = 1815
console.log(lot.availability());                    // { SMALL: 1, MEDIUM: 1, LARGE: 0 }
```

## Code walkthrough

1. `SIZE_RANK` + `NEEDS` maps se 'kaunsi gaadi kis spot mein fit' ka rule ek jagah – if/else nahi.
2. `ParkingSpot` apni state khud sambhalta hai (`private vehicle`) – bahar se seedha change nahi (encapsulation).
3. `Floor.findSpot` best-fit choose karta hai: chhota se chhota spot jo fit ho.
4. `FeeStrategy` interface – Hourly aur Weekend dono swappable; WeekendFee base strategy ko wrap karta hai (Decorator jaisa).
5. `ParkingLot` sirf coordinate karta hai: floor dhoondho, ticket banao, fee strategy ko pooch lo.

## Patterns & principles used

| Where | What |
|---|---|
| FeeStrategy | Strategy (+ Decorator for WeekendFee) |
| ParkingLot → Floor → Spot | Composition (owns) |
| Spot assignment rule | Data-driven map, OCP friendly |
| Ticket ids, errors | Custom error class, encapsulated sequence |

## Step 6 – Extensions (interviewer poochega)

| Ask | How the design handles it |
|---|---|
| Electric vehicle charging spots | Naya `SpotSize`/feature flag `hasCharger`; `canFit` mein check |
| Monthly pass | Naya `FeeStrategy` jo pass holders ko 0 de (ya `PassFee` decorator) |
| Multiple entry gates simultaneously | Spot claim atomic banao – `findSpot + park` ek lock ke andar (Essentials → Concurrency) |
| Display board per floor | Observer: spot park/free hone par board ko event |

## Follow-up questions

::: details Spot dhoondhna O(n) hai, faster kaise?
Har floor par size-wise free-spot queue/min-heap rakho. Park = pop, free = push. O(1)/O(log n).
:::

::: details ParkingLot Singleton hona chahiye?
Zaroori nahi. Ek instance banao aur DI se pass karo – testable rehta hai. Singleton bolo toh trade-off bhi bolo.
:::

::: details Vehicle ko abstract class + Car/Bike subclasses kyun nahi?
Kar sakte ho. Yahan behaviour alag nahi tha, sirf type – isliye enum simple hai. Agar har vehicle ka behaviour alag ho (EV charging) toh subclasses.
:::

## Silly doubts (koi sawaal chhota nahi hota)

::: details Ticket mein spot ka reference kyun?
Unpark par seedha us spot ko free karna hai – dhoondhna na pade.
:::

::: details Date pass kyun ki park/unpark mein?
Testing ke liye – fixed time de sakte hain. Production mein default `new Date()`.
:::
