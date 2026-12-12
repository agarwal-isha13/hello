# Enums & state machines

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Object ka status field hai?"] -- no --> Z["Normal class"]
  A -- yes --> B{"Kya har status mein sirf kuch actions allowed hain?"}
  B -- no --> C["Simple enum / union"]
  B -- yes --> D{"Har state mein behaviour bahut alag?"}
  D -- no --> E["Enum + transition table"]
  D -- yes --> F["State pattern (class per state)"]
```

## Kyun zaroori hai LLD mein?

Lagbhag har LLD problem mein ek **lifecycle** hoti hai: Ticket (Booked → Cancelled), Elevator (Idle → MovingUp → DoorsOpen), Order (Placed → Paid → Delivered). Interviewer dekhta hai:

1. Kya tumne states clearly define ki?
2. Kya **galat transition** (Delivered → Paid) block hota hai?
3. Kya naya state add karna aasaan hai?

## Step 1 – states ko type banao

```ts
const BookingStatus = {
  Held: "HELD",
  Confirmed: "CONFIRMED",
  Cancelled: "CANCELLED",
  Expired: "EXPIRED",
} as const;
type BookingStatus = (typeof BookingStatus)[keyof typeof BookingStatus];

console.log(Object.values(BookingStatus)); // [ 'HELD', 'CONFIRMED', 'CANCELLED', 'EXPIRED' ]
```

## Step 2 – transition table (sabse useful tool)

```ts
type Status = "HELD" | "CONFIRMED" | "CANCELLED" | "EXPIRED";
type Event = "pay" | "cancel" | "timeout";

const NEXT: Record<Status, Partial<Record<Event, Status>>> = {
  HELD:      { pay: "CONFIRMED", cancel: "CANCELLED", timeout: "EXPIRED" },
  CONFIRMED: { cancel: "CANCELLED" },
  CANCELLED: {},
  EXPIRED:   {},
};

class Booking {
  private history: Status[] = [];
  constructor(public status: Status = "HELD") { this.history.push(status); }

  fire(event: Event): Status {
    const next = NEXT[this.status][event];
    if (!next) throw new Error(`Invalid: ${event} in ${this.status}`);
    this.status = next;
    this.history.push(next);
    return next;
  }

  timeline() { return this.history.join(" → "); }
}

const b = new Booking();
b.fire("pay");
b.fire("cancel");
console.log(b.timeline());           // HELD → CONFIRMED → CANCELLED
try { b.fire("pay"); } catch (e) { console.log((e as Error).message); }
// Invalid: pay in CANCELLED
```

**Fayde:** saare rules ek table mein · naya state = table mein ek row · history/audit free mein.

## Step 3 – UML state diagram (interview mein draw karo)

```mermaid
stateDiagram-v2
  [*] --> HELD
  HELD --> CONFIRMED: pay
  HELD --> CANCELLED: cancel
  HELD --> EXPIRED: timeout
  CONFIRMED --> CANCELLED: cancel
```

## Kab State pattern?

Jab har state mein **kai methods** ka behaviour alag ho (Vending machine: insertCoin, pressButton, refund – teeno har state mein alag). Dekho → Patterns → State.

## Exhaustive check – koi state chhoot na jaaye

```ts
type Light = "RED" | "YELLOW" | "GREEN";

function nextLight(l: Light): Light {
  switch (l) {
    case "RED": return "GREEN";
    case "GREEN": return "YELLOW";
    case "YELLOW": return "RED";
    default: { const x: never = l; return x; }   // naya colour add kiya aur case bhool gaye? compile error
  }
}
console.log(nextLight("RED"), nextLight("GREEN")); // GREEN YELLOW
```

## Silly doubts (koi sawaal chhota nahi hota)

::: details Status ko boolean flags se kyun nahi (isPaid, isCancelled)?
Flags se impossible combinations ban jaate hain (isPaid=true, isCancelled=true, isExpired=true?). Ek status field ek time par ek hi value rakhta hai.
:::

::: details Transition table kahan rakhun – class ke andar ya bahar?
Ek jagah, class ke paas (static ya module constant). Bas har method mein alag if-else mat bikherna.
:::

::: details Database mein status kaise store karte hain?
String column (`'CONFIRMED'`). Isliye string enum/union best hai – DB aur code mein same value.
:::

## Quick quiz

1. Invalid transition par kya hona chahiye?  
   **A.** Chupchaap ignore · **B.** Clear error / rejected · **C.** Status reset · **D.** Crash
2. Naya state add karne ka sabse aasaan tareeka?  
   **A.** Har method mein if · **B.** Transition table mein row · **C.** Naya boolean flag · **D.** Comment

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
