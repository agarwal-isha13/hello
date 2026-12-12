# Food Delivery (Swiggy/Zomato)

<p class="lead">Hard · Patterns: State (order), Strategy (assignment, pricing), Observer, Facade</p>

::: tip Pehle khud try karo
45 minute ka timer lagao. Requirements padh ke khud diagram aur code banao, phir neeche se milao.
:::

## Problem

Customer restaurant se items order kare, restaurant accept kare, delivery partner assign ho, order track ho (PLACED → ACCEPTED → PREPARING → PICKED_UP → DELIVERED), cancel rules, bill with fees/discount.

## Step 1 – Requirements

**Functional (must have):**

- Restaurants with menu (items, price, availability)
- Cart → order (single restaurant per order)
- Bill: item total + delivery fee + taxes − coupon
- Order state machine + cancel allowed only before PICKED_UP
- Assign nearest free delivery partner when food is being prepared
- Status updates to customer, restaurant, partner

**Out of scope (bol do):**

- Payments, maps, ratings (extension)

**Clarifying questions (aur hamara assumption):**

| Question | Assumption |
|---|---|
| Multiple restaurants in one order? | Nahi |
| Delivery fee? | Distance based; free above ₹500 |

## Step 2 – Entities

| Class / type | Responsibility |
|---|---|
| `Restaurant, MenuItem` | catalog |
| `Cart / OrderLine` | items + qty |
| `Order` | status machine, bill |
| `BillCalculator + Coupon` | pricing chain |
| `AssignmentStrategy` | pick partner |
| `OrderService` | place, advance, cancel; notify |

## Step 3 – Class diagram

```mermaid
classDiagram
  class OrderService {
    +place(customer, restaurantId, lines, coupon) Order
    +advance(orderId) OrderStatus
    +cancel(orderId) void
  }
  class Order {
    +id string
    +status OrderStatus
    +bill Bill
    +partner Partner
  }
  class Restaurant {
    +id string
    +menu Map
  }
  class Partner {
    +id string
    +free boolean
  }
  class Coupon {
    <<interface>>
    +discount(subtotal number) number
  }
  class AssignmentStrategy {
    <<interface>>
    +assign(partners Partner[], r Restaurant) Partner
  }
  class OrderListener {
    <<interface>>
    +onStatus(o Order) void
  }
  OrderService o-- Order
  OrderService --> Restaurant
  OrderService --> AssignmentStrategy
  OrderService --> OrderListener
  Order --> Partner
  OrderService ..> Coupon
```

## Order state

```mermaid
stateDiagram-v2
  [*] --> PLACED
  PLACED --> ACCEPTED
  ACCEPTED --> PREPARING: partner assigned
  PREPARING --> PICKED_UP
  PICKED_UP --> DELIVERED
  PLACED --> CANCELLED
  ACCEPTED --> CANCELLED
  PREPARING --> CANCELLED
  DELIVERED --> [*]
  CANCELLED --> [*]
```

## Step 4 & 5 – Code (TypeScript)

```ts
type OrderStatus = "PLACED" | "ACCEPTED" | "PREPARING" | "PICKED_UP" | "DELIVERED" | "CANCELLED";
interface Point { x: number; y: number; }
const km = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

interface MenuItem { id: string; name: string; price: number; available: boolean; }
class Restaurant {
  constructor(public readonly id: string, public readonly name: string, public readonly at: Point,
              public readonly menu: Map<string, MenuItem>) {}
}
class Partner { free = true; constructor(public readonly id: string, public at: Point) {} }

interface Coupon { code: string; discount(subtotal: number): number; }
const FLAT100: Coupon = { code: "FLAT100", discount: s => (s >= 300 ? 100 : 0) };
const PCT20: Coupon = { code: "PCT20", discount: s => Math.min(150, Math.round(s * 0.2)) };

interface Bill { items: number; delivery: number; tax: number; discount: number; total: number; }

function makeBill(subtotal: number, distanceKm: number, coupon?: Coupon): Bill {
  const delivery = subtotal >= 500 ? 0 : Math.round(20 + 8 * distanceKm);
  const tax = Math.round(subtotal * 0.05);
  const discount = coupon ? coupon.discount(subtotal) : 0;
  return { items: subtotal, delivery, tax, discount, total: subtotal + delivery + tax - discount };
}

interface AssignmentStrategy { assign(ps: Partner[], r: Restaurant): Partner | undefined; }
const nearestFree: AssignmentStrategy = {
  assign: (ps, r) => ps.filter(p => p.free).sort((a, b) => km(a.at, r.at) - km(b.at, r.at))[0],
};

const FLOW: OrderStatus[] = ["PLACED", "ACCEPTED", "PREPARING", "PICKED_UP", "DELIVERED"];
const CANCELLABLE = new Set<OrderStatus>(["PLACED", "ACCEPTED", "PREPARING"]);

class Order {
  status: OrderStatus = "PLACED";
  partner: Partner | null = null;
  constructor(public readonly id: string, public readonly customer: string,
              public readonly restaurant: Restaurant, public readonly bill: Bill) {}
}

class OrderService {
  private orders = new Map<string, Order>();
  private seq = 0;
  constructor(private restaurants: Map<string, Restaurant>, private partners: Partner[],
              private assigner: AssignmentStrategy, private notify: (o: Order) => void) {}

  place(customer: string, home: Point, restaurantId: string, lines: [string, number][], coupon?: Coupon) {
    const r = this.restaurants.get(restaurantId);
    if (!r) throw new Error("Unknown restaurant");
    let subtotal = 0;
    for (const [itemId, qty] of lines) {
      const item = r.menu.get(itemId);
      if (!item || !item.available) throw new Error(`${itemId} not available`);
      subtotal += item.price * qty;
    }
    const o = new Order(`O${++this.seq}`, customer, r, makeBill(subtotal, km(r.at, home), coupon));
    this.orders.set(o.id, o);
    this.notify(o);
    return o;
  }

  advance(id: string): OrderStatus {
    const o = this.orders.get(id)!;
    const i = FLOW.indexOf(o.status);
    if (i < 0 || i === FLOW.length - 1) throw new Error(`Cannot advance ${o.status}`);
    const next = FLOW[i + 1];
    if (next === "PREPARING") {
      const p = this.assigner.assign(this.partners, o.restaurant);
      if (!p) throw new Error("No delivery partner free – retry later");
      p.free = false; o.partner = p;
    }
    if (next === "DELIVERED") o.partner!.free = true;
    o.status = next;
    this.notify(o);
    return next;
  }

  cancel(id: string) {
    const o = this.orders.get(id)!;
    if (!CANCELLABLE.has(o.status)) throw new Error(`Cannot cancel after ${o.status}`);
    if (o.partner) o.partner.free = true;
    o.status = "CANCELLED";
    this.notify(o);
  }
}

// ---------------- demo ----------------
const menu = new Map<string, MenuItem>([
  ["pbm", { id: "pbm", name: "Paneer Butter Masala", price: 240, available: true }],
  ["naan", { id: "naan", name: "Butter Naan", price: 50, available: true }],
  ["gj", { id: "gj", name: "Gulab Jamun", price: 80, available: false }],
]);
const svc = new OrderService(
  new Map([["r1", new Restaurant("r1", "Punjabi Tadka", { x: 0, y: 0 }, menu)]]),
  [new Partner("P1", { x: 5, y: 5 }), new Partner("P2", { x: 1, y: 0 })],
  nearestFree,
  o => console.log(`  ${o.id} → ${o.status}${o.partner ? ` (partner ${o.partner.id})` : ""}`),
);

const o1 = svc.place("isha", { x: 3, y: 4 }, "r1", [["pbm", 1], ["naan", 2]], FLAT100);
//   O1 → PLACED
console.log(o1.bill);  // { items: 340, delivery: 60, tax: 17, discount: 100, total: 317 }
svc.advance(o1.id);    //   O1 → ACCEPTED
svc.advance(o1.id);    //   O1 → PREPARING (partner P2)
svc.advance(o1.id);    //   O1 → PICKED_UP (partner P2)
try { svc.cancel(o1.id); } catch (e) { console.log((e as Error).message); }  // Cannot cancel after PICKED_UP
svc.advance(o1.id);    //   O1 → DELIVERED (partner P2)
try { svc.place("riya", { x: 0, y: 1 }, "r1", [["gj", 2]]); } catch (e) { console.log((e as Error).message); } // gj not available
```

## Code walkthrough

1. Order flow ek array (`FLOW`) – advance = next step; cancel rule ek Set mein.
2. Partner assignment PREPARING par – Strategy (nearest, least-busy, batching).
3. Bill pure function – coupons as objects (Strategy); test karna easy.
4. notify callback = Observer hook; real app mein event bus → push/SMS/restaurant tablet.
5. Unavailable item order place hone se pehle reject.

## Patterns & principles used

| Where | What |
|---|---|
| Order status | State machine |
| Coupons | Strategy |
| Assignment | Strategy |
| notify | Observer |
| OrderService | Facade |

## Step 6 – Extensions (interviewer poochega)

| Ask | How the design handles it |
|---|---|
| Multiple coupons / stacking rules | Chain of Responsibility over discount rules |
| Partner rejects order | New state ASSIGNING; on reject assign next |
| Live tracking | Partner location stream → Observer to customer app |
| Surge delivery fee in rain | `DeliveryFeeStrategy` with weather/demand input |

## Follow-up questions

::: details Restaurant reject kare toh?
PLACED → REJECTED (new terminal state) + refund event.
:::

::: details Partner ko kab assign karein?
Trade-off: jaldi assign = partner wait karega; late = food thanda. Prep time estimate ke hisaab se schedule – Strategy.
:::

::: details Scale?
Order service, restaurant service, dispatch service alag; events via Kafka – HLD discussion.
:::
