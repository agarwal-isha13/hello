# Elevator System

<p class="lead">Medium · Patterns: State, Strategy (scheduler), Observer</p>

::: tip Pehle khud try karo
45 minute ka timer lagao. Requirements padh ke khud diagram aur code banao, phir neeche se milao.
:::

## Problem

Building mein multiple elevators. Floor par log UP/DOWN button dabate hain (external request), lift ke andar floor button (internal request). Controller decide kare kaunsi lift jaayegi, aur lift requests ko efficient order mein serve kare.

## Step 1 – Requirements

**Functional (must have):**

- N floors, M elevators
- External request: floor + direction
- Internal request: target floor
- Controller best elevator assign kare (strategy swappable)
- Elevator: IDLE / MOVING_UP / MOVING_DOWN; same direction ke stops pehle (SCAN/LOOK)
- Simulation step-by-step (tick)

**Out of scope (bol do):**

- Weight limit, emergency, door sensors (extension)
- Real-time threads

**Clarifying questions (aur hamara assumption):**

| Question | Assumption |
|---|---|
| Assignment rule? | Nearest elevator jo idle ho ya usi direction mein aa raha ho |
| Time model? | Discrete ticks: har tick ek floor move |

## Step 2 – Entities

| Class / type | Responsibility |
|---|---|
| `Direction / ElevatorState` | UP, DOWN, IDLE |
| `Request` | floor (+ direction for external) |
| `Elevator` | current floor, state, up-stops & down-stops sets; step() |
| `Scheduler` | interface: pick(elevators, request) |
| `NearestScheduler` | cost function |
| `ElevatorController` | elevators + scheduler; handle requests; tick() |

## Step 3 – Class diagram

```mermaid
classDiagram
  class ElevatorController {
    -elevators Elevator[]
    -scheduler Scheduler
    +request(floor number, dir Direction) Elevator
    +tick() void
  }
  class Scheduler {
    <<interface>>
    +pick(es Elevator[], floor number, dir Direction) Elevator
  }
  class NearestScheduler
  class Elevator {
    +id number
    +floor number
    +state ElevatorState
    -upStops Set
    -downStops Set
    +addStop(f number) void
    +step() string
  }
  ElevatorController o-- Elevator
  ElevatorController --> Scheduler
  Scheduler <|.. NearestScheduler
```

## Elevator state

```mermaid
stateDiagram-v2
  [*] --> IDLE
  IDLE --> MOVING_UP: stop above
  IDLE --> MOVING_DOWN: stop below
  MOVING_UP --> MOVING_UP: more stops above
  MOVING_UP --> MOVING_DOWN: no stops above, stops below
  MOVING_UP --> IDLE: no stops
  MOVING_DOWN --> MOVING_DOWN: more stops below
  MOVING_DOWN --> MOVING_UP: no stops below, stops above
  MOVING_DOWN --> IDLE: no stops
```

## Step 4 & 5 – Code (TypeScript)

```ts
type Direction = "UP" | "DOWN";
type ElevatorState = "IDLE" | "MOVING_UP" | "MOVING_DOWN";

class Elevator {
  state: ElevatorState = "IDLE";
  private stops = new Set<number>();

  constructor(public readonly id: number, public floor = 0) {}

  addStop(f: number) {
    if (f !== this.floor) this.stops.add(f);
    if (this.state === "IDLE") this.state = f > this.floor ? "MOVING_UP" : f < this.floor ? "MOVING_DOWN" : "IDLE";
  }

  pending() { return [...this.stops].sort((a, b) => a - b); }

  // LOOK algorithm: keep going in current direction while stops exist that way
  step(): string {
    if (this.state === "IDLE") return `E${this.id} idle at ${this.floor}`;
    this.floor += this.state === "MOVING_UP" ? 1 : -1;
    let msg = `E${this.id} → ${this.floor}`;
    if (this.stops.delete(this.floor)) msg += " (doors open)";
    const above = [...this.stops].some(s => s > this.floor);
    const below = [...this.stops].some(s => s < this.floor);
    if (this.state === "MOVING_UP" && !above) this.state = below ? "MOVING_DOWN" : "IDLE";
    else if (this.state === "MOVING_DOWN" && !below) this.state = above ? "MOVING_UP" : "IDLE";
    return msg;
  }
}

interface Scheduler {
  pick(elevators: Elevator[], floor: number, dir: Direction): Elevator;
}

class NearestScheduler implements Scheduler {
  pick(es: Elevator[], floor: number, dir: Direction) {
    const cost = (e: Elevator) => {
      const dist = Math.abs(e.floor - floor);
      if (e.state === "IDLE") return dist;
      const comingTowards =
        (e.state === "MOVING_UP" && dir === "UP" && e.floor <= floor) ||
        (e.state === "MOVING_DOWN" && dir === "DOWN" && e.floor >= floor);
      return comingTowards ? dist : dist + 100;          // penalty: going away
    };
    return es.reduce((best, e) => (cost(e) < cost(best) ? e : best));
  }
}

class ElevatorController {
  constructor(private elevators: Elevator[], private scheduler: Scheduler) {}

  request(floor: number, dir: Direction) {                // hall button
    const e = this.scheduler.pick(this.elevators, floor, dir);
    e.addStop(floor);
    return e;
  }
  press(elevatorId: number, floor: number) {              // cabin button
    this.elevators.find(e => e.id === elevatorId)!.addStop(floor);
  }
  tick() { return this.elevators.map(e => e.step()); }
}

// ---------------- demo ----------------
const e1 = new Elevator(1, 0), e2 = new Elevator(2, 8);
const ctrl = new ElevatorController([e1, e2], new NearestScheduler());

console.log(ctrl.request(2, "UP").id);    // 1  (E1 at 0 is nearest)
console.log(ctrl.request(7, "DOWN").id);  // 2  (E2 at 8 is nearest)
ctrl.press(1, 4);                         // passenger in E1 wants 4

for (let t = 0; t < 4; t++) console.log(ctrl.tick().join(" | "));
// E1 → 1 | E2 → 7 (doors open)
// E1 → 2 (doors open) | E2 idle at 7
// E1 → 3 | E2 idle at 7
// E1 → 4 (doors open) | E2 idle at 7
```

## Code walkthrough

1. Elevator sirf apni movement jaanta hai: stops set + LOOK rule (direction tab tak jab tak us taraf stops hain).
2. Scheduler interface – NearestScheduler cost function; kal zone-based ya energy-saving scheduler plug kar sakte ho.
3. Controller requests route karta hai aur simulation tick chalata hai.
4. Discrete ticks – testing aur interview demo ke liye deterministic.

## Patterns & principles used

| Where | What |
|---|---|
| Scheduler | Strategy |
| Elevator states | State machine (enum) |
| Controller | Mediator between buttons and elevators |

## Step 6 – Extensions (interviewer poochega)

| Ask | How the design handles it |
|---|---|
| Display panels per floor | Observer: elevator floor change → panels update |
| Weight / capacity limit | Elevator `load`; scheduler cost mein full lifts skip |
| Maintenance mode | New state `MAINTENANCE`; scheduler skips |
| Peak hours (morning all go up) | `PeakHourScheduler` – lifts ground floor par park |

## Follow-up questions

::: details SCAN vs LOOK?
SCAN top/bottom tak jaata hai; LOOK last request tak jaake mud jaata hai – kam movement.
:::

::: details Real threads?
Har elevator ek async loop / worker; shared state controller ke paas; request queue lock-free JS mein single thread se.
:::

::: details Starvation?
Ek floor bahut der wait na kare – cost mein waiting time add karo.
:::
