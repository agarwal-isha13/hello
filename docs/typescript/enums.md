# Enums & union literals

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Fixed set of values (status, direction)"] --> B{"Values ko loop karna / runtime object chahiye?"}
  B -- yes --> C["const object + as const (ya enum)"]
  B -- no --> D["Union literal type: 'OPEN' | 'CLOSED'"]
```

## Enum

```ts
enum OrderStatus {
  Pending = "PENDING",
  Paid = "PAID",
  Shipped = "SHIPPED",
  Cancelled = "CANCELLED",
}

function canCancel(status: OrderStatus) {
  return status === OrderStatus.Pending || status === OrderStatus.Paid;
}

console.log(canCancel(OrderStatus.Paid));    // true
console.log(canCancel(OrderStatus.Shipped)); // false
console.log(Object.values(OrderStatus));     // [ 'PENDING', 'PAID', 'SHIPPED', 'CANCELLED' ]
```

> Hamesha **string enum** (`= "PAID"`) use karo. Number enum (`Pending, Paid`) logs mein `0, 1` dikhata hai – debug karna mushkil.

## Union literal – simpler option

```ts
type Status = "PENDING" | "PAID" | "SHIPPED" | "CANCELLED";

function label(s: Status) {
  return s.toLowerCase();
}
console.log(label("PAID")); // paid
```

## `as const` object – dono ka best

```ts
const VehicleType = {
  Bike: "BIKE",
  Car: "CAR",
  Truck: "TRUCK",
} as const;

type VehicleType = (typeof VehicleType)[keyof typeof VehicleType]; // "BIKE" | "CAR" | "TRUCK"

const allTypes = Object.values(VehicleType);
console.log(allTypes);                 // [ 'BIKE', 'CAR', 'TRUCK' ]

function fee(t: VehicleType) {
  return { BIKE: 10, CAR: 30, TRUCK: 60 }[t];
}
console.log(fee(VehicleType.Car));     // 30
console.log(fee("TRUCK"));             // 60
```

## LLD use – simple state machine

```ts
type DoorState = "OPEN" | "CLOSED" | "LOCKED";

const allowed: Record<DoorState, DoorState[]> = {
  OPEN: ["CLOSED"],
  CLOSED: ["OPEN", "LOCKED"],
  LOCKED: ["CLOSED"],
};

class Door {
  state: DoorState = "CLOSED";
  moveTo(next: DoorState) {
    if (!allowed[this.state].includes(next)) {
      throw new Error(`Cannot go from ${this.state} to ${next}`);
    }
    this.state = next;
  }
}

const door = new Door();
door.moveTo("LOCKED");
console.log(door.state);   // LOCKED
try { door.moveTo("OPEN"); } catch (e) { console.log((e as Error).message); }
// Cannot go from LOCKED to OPEN
```

| | `enum` | Union literal | `as const` object |
|---|---|---|---|
| Runtime object | ✅ | ❌ | ✅ |
| Loop over values | ✅ | ❌ | ✅ |
| Plain strings allowed (`"PAID"`) | ❌ | ✅ | ✅ |
| Extra JS code | Haan | Nahi | Thoda |

## Silly doubts (koi sawaal chhota nahi hota)

::: details Enum use karna galat hai kya? Log mana karte hain.
Galat nahi. Kuch teams union/as const prefer karti hain kyunki enum extra JS generate karta hai. Interview mein enum bilkul theek hai – readable hai.
:::

::: details const enum kya hai?
Compile ke baad values inline ho jaati hain, object nahi banta. Kuch build tools (Babel, isolatedModules) ke saath problem deta hai – avoid karo.
:::

::: details Enum ko string se compare kar sakte hain?
String enum mein `status === 'PAID'` TS error dega. `OrderStatus.Paid` likho.
:::

## Quick quiz

1. Kaunsa runtime par loop karne deta hai?  
   **A.** Union literal · **B.** enum / as const object · **C.** interface · **D.** type alias
2. String enum kyun better?  
   **A.** Fast · **B.** Logs mein readable values · **C.** Kam code · **D.** Required

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
