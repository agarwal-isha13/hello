# Ride Sharing (Uber)

<p class="lead">Hard · Patterns: Strategy (matching, pricing), State (ride), Observer</p>

::: tip Pehle khud try karo
45 minute ka timer lagao. Requirements padh ke khud diagram aur code banao, phir neeche se milao.
:::

## Problem

Rider ride request kare, system nearest available driver match kare, ride lifecycle chale (REQUESTED → ACCEPTED → STARTED → COMPLETED / CANCELLED), fare calculate ho (surge ke saath), dono ko updates milen.

## Step 1 – Requirements

**Functional (must have):**

- Riders, drivers with location + availability + vehicle type
- Request ride: pickup, drop, vehicle type
- Matching: nearest available driver (strategy swappable)
- Ride state machine with valid transitions
- Fare: base + per km + surge (demand/supply)
- Notify rider & driver on status change
- Driver gets 'available' again after ride

**Out of scope (bol do):**

- Maps/routing API, payments
- Driver accept/reject timeouts (extension)

**Clarifying questions (aur hamara assumption):**

| Question | Assumption |
|---|---|
| Distance? | Straight-line (haversine ya simple Euclid for demo) |
| Surge? | Active requests / available drivers ratio se |

## Step 2 – Entities

| Class / type | Responsibility |
|---|---|
| `Location` | lat/lng (demo: x,y km) |
| `Driver, Rider` | people |
| `Ride` | state machine, fare |
| `MatchingStrategy` | pick driver |
| `PricingStrategy` | fare(ride, surge) |
| `RideService` | request, accept, start, complete, cancel; notifies |

## Step 3 – Class diagram

```mermaid
classDiagram
  class RideService {
    +request(rider, pickup, drop, type) Ride
    +start(rideId) void
    +complete(rideId) number
    +cancel(rideId) void
  }
  class Ride {
    +id string
    +status RideStatus
    +fare number
    +transition(to RideStatus) void
  }
  class Driver {
    +id string
    +loc Location
    +available boolean
    +type VehicleType
  }
  class MatchingStrategy {
    <<interface>>
    +match(drivers Driver[], pickup Location, type) Driver
  }
  class PricingStrategy {
    <<interface>>
    +fare(km number, type, surge number) number
  }
  class RideListener {
    <<interface>>
    +onUpdate(ride Ride) void
  }
  RideService o-- Ride
  RideService o-- Driver
  RideService --> MatchingStrategy
  RideService --> PricingStrategy
  RideService --> RideListener
  Ride --> Driver
```

## Ride state

```mermaid
stateDiagram-v2
  [*] --> REQUESTED
  REQUESTED --> ACCEPTED: driver matched
  REQUESTED --> CANCELLED
  ACCEPTED --> STARTED: rider picked up
  ACCEPTED --> CANCELLED
  STARTED --> COMPLETED
  COMPLETED --> [*]
  CANCELLED --> [*]
```

## Step 4 & 5 – Code (TypeScript)

```ts
type VehicleType = "AUTO" | "MINI" | "SEDAN";
type RideStatus = "REQUESTED" | "ACCEPTED" | "STARTED" | "COMPLETED" | "CANCELLED";
interface Location { x: number; y: number; }                 // km grid for demo
const dist = (a: Location, b: Location) => Math.hypot(a.x - b.x, a.y - b.y);

class Driver {
  available = true;
  constructor(public readonly id: string, public loc: Location, public readonly type: VehicleType) {}
}

const ALLOWED: Record<RideStatus, RideStatus[]> = {
  REQUESTED: ["ACCEPTED", "CANCELLED"], ACCEPTED: ["STARTED", "CANCELLED"],
  STARTED: ["COMPLETED"], COMPLETED: [], CANCELLED: [],
};

class Ride {
  status: RideStatus = "REQUESTED";
  driver: Driver | null = null;
  fare = 0;
  constructor(public readonly id: string, public readonly rider: string, public readonly pickup: Location,
              public readonly drop: Location, public readonly type: VehicleType, public readonly surge: number) {}
  transition(to: RideStatus) {
    if (!ALLOWED[this.status].includes(to)) throw new Error(`Ride ${this.id}: ${this.status} → ${to} not allowed`);
    this.status = to;
  }
}

interface MatchingStrategy { match(ds: Driver[], pickup: Location, type: VehicleType): Driver | undefined; }
class NearestDriver implements MatchingStrategy {
  constructor(private maxKm = 5) {}
  match(ds: Driver[], p: Location, type: VehicleType) {
    return ds.filter(d => d.available && d.type === type && dist(d.loc, p) <= this.maxKm)
             .sort((a, b) => dist(a.loc, p) - dist(b.loc, p))[0];
  }
}

interface PricingStrategy { fare(km: number, type: VehicleType, surge: number): number; }
class StandardPricing implements PricingStrategy {
  private rate: Record<VehicleType, { base: number; perKm: number }> = {
    AUTO: { base: 25, perKm: 12 }, MINI: { base: 40, perKm: 15 }, SEDAN: { base: 60, perKm: 20 },
  };
  fare(km: number, type: VehicleType, surge: number) {
    const r = this.rate[type];
    return Math.round((r.base + r.perKm * km) * surge);
  }
}

interface RideListener { onUpdate(r: Ride): void; }

class RideService {
  private rides = new Map<string, Ride>();
  private seq = 0;
  constructor(private drivers: Driver[], private matcher: MatchingStrategy,
              private pricing: PricingStrategy, private listeners: RideListener[] = []) {}

  private surge(type: VehicleType) {
    const waiting = [...this.rides.values()].filter(r => r.status === "REQUESTED" && r.type === type).length + 1;
    const free = this.drivers.filter(d => d.available && d.type === type).length;
    return free === 0 ? 2 : Math.min(2, Math.max(1, waiting / free));
  }
  private emit(r: Ride) { this.listeners.forEach(l => l.onUpdate(r)); }
  private get(id: string) { const r = this.rides.get(id); if (!r) throw new Error("No ride"); return r; }

  request(rider: string, pickup: Location, drop: Location, type: VehicleType): Ride {
    const ride = new Ride(`R${++this.seq}`, rider, pickup, drop, type, this.surge(type));
    this.rides.set(ride.id, ride);
    const d = this.matcher.match(this.drivers, pickup, type);
    if (d) {
      d.available = false;                     // claim driver (no await in between → atomic)
      ride.driver = d;
      ride.transition("ACCEPTED");
    }
    this.emit(ride);
    return ride;
  }

  start(id: string) { const r = this.get(id); r.transition("STARTED"); this.emit(r); }

  complete(id: string) {
    const r = this.get(id);
    r.transition("COMPLETED");
    r.fare = this.pricing.fare(dist(r.pickup, r.drop), r.type, r.surge);
    r.driver!.loc = r.drop;
    r.driver!.available = true;
    this.emit(r);
    return r.fare;
  }

  cancel(id: string) {
    const r = this.get(id);
    r.transition("CANCELLED");
    if (r.driver) r.driver.available = true;
    this.emit(r);
  }
}

// ---------------- demo ----------------
const drivers = [new Driver("D1", { x: 1, y: 1 }, "MINI"), new Driver("D2", { x: 3, y: 3 }, "MINI"), new Driver("D3", { x: 0, y: 1 }, "AUTO")];
const svc = new RideService(drivers, new NearestDriver(), new StandardPricing(), [
  { onUpdate: r => console.log(`  [notify ${r.rider}] ${r.id} ${r.status}${r.driver ? " – driver " + r.driver.id : ""}`) },
]);

const r1 = svc.request("isha", { x: 0, y: 0 }, { x: 3, y: 4 }, "MINI");   //   [notify isha] R1 ACCEPTED – driver D1
svc.start(r1.id);                                                         //   [notify isha] R1 STARTED – driver D1
const r2 = svc.request("riya", { x: 0, y: 0 }, { x: 0, y: 2 }, "MINI");   //   [notify riya] R2 ACCEPTED – driver D2
console.log(r2.surge);                                                     // 1
console.log(svc.complete(r1.id));                                          //   [notify isha] R1 COMPLETED – driver D1
                                                                           // 115  (40 + 15 × 5 km)
const r3 = svc.request("aman", { x: 9, y: 9 }, { x: 9, y: 10 }, "AUTO");  //   [notify aman] R3 REQUESTED  (no driver within 5 km)
svc.cancel(r3.id);                                                         //   [notify aman] R3 CANCELLED
try { svc.start(r3.id); } catch (e) { console.log((e as Error).message); } // Ride R3: CANCELLED → STARTED not allowed
```

## Code walkthrough

1. Ride status transitions ek table mein – galat jump turant error.
2. Matching aur pricing dono Strategy – city-wise ya A/B test ke liye alag algorithms.
3. Surge = waiting requests / free drivers (1×–2× clamp).
4. Listeners (Observer) – rider app, driver app, analytics sab subscribe kar sakte hain.
5. Driver claim bina await ke – ek driver do rides ko nahi milega (single process).

## Patterns & principles used

| Where | What |
|---|---|
| Matching / pricing | Strategy |
| Ride lifecycle | State machine |
| Listeners | Observer |
| RideService | Facade / application service |

## Step 6 – Extensions (interviewer poochega)

| Ask | How the design handles it |
|---|---|
| Driver accept/reject with timeout | New status OFFERED; offer next nearest on timeout |
| Ride pooling | PoolMatchingStrategy – route overlap check |
| Nearby search fast | Geo index: geohash / quadtree / Redis GEO instead of scanning all drivers |
| Ratings | Rating entity after COMPLETED; matching can prefer high-rated |

## Follow-up questions

::: details Lakhon drivers mein nearest kaise?
Geo-hash cells / QuadTree / Redis GEOSEARCH – sirf aas-paas ki cells scan.
:::

::: details Do servers ek driver ko assign kar dein?
Driver row par atomic compare-and-set (`UPDATE drivers SET available=false WHERE id=? AND available=true`).
:::

::: details Live location?
Drivers har 3–5 s location bhejte hain (WebSocket); location service geo index update karta hai.
:::
