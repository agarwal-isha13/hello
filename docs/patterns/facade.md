# Facade

<p class="lead">Structural pattern · complex system ka ek simple darwaza</p>

::: tip Ek line mein
Kai complex subsystems ke upar **ek simple interface** do. Client ko andar ki 10 classes jaanne ki zaroorat nahi.
:::

**Real-life:** Hotel reception: room, food, cab, laundry – sab ek call se. Tumhe har department ka number nahi chahiye.

## Picture – UML class diagram

```mermaid
classDiagram
  class OrderFacade {
    +placeOrder(userId string, items string[]) string
  }
  class InventoryService {
    +reserve(items string[]) boolean
  }
  class PaymentService {
    +charge(userId string, amount number) boolean
  }
  class ShippingService {
    +schedule(userId string) string
  }
  class EmailService {
    +confirm(userId string) void
  }
  OrderFacade --> InventoryService
  OrderFacade --> PaymentService
  OrderFacade --> ShippingService
  OrderFacade --> EmailService
  Client --> OrderFacade
```

## Code (TypeScript)

```ts
class InventoryService { reserve(items: string[]) { return items.length > 0; } }
class PaymentService { charge(user: string, amount: number) { return amount < 100000; } }
class ShippingService { schedule(user: string) { return `TRK-${user.toUpperCase()}`; } }
class EmailService { confirm(user: string, trk: string) { console.log(`Email to ${user}: shipped ${trk}`); } }

class OrderFacade {
  constructor(
    private inventory = new InventoryService(),
    private payment = new PaymentService(),
    private shipping = new ShippingService(),
    private email = new EmailService(),
  ) {}

  placeOrder(user: string, items: string[], amount: number): string {
    if (!this.inventory.reserve(items)) return "Out of stock";
    if (!this.payment.charge(user, amount)) return "Payment failed";
    const trk = this.shipping.schedule(user);
    this.email.confirm(user, trk);
    return `Order placed, tracking ${trk}`;
  }
}

// Client: ek call
const shop = new OrderFacade();
console.log(shop.placeOrder("isha", ["keyboard"], 1999));
// Email to isha: shipped TRK-ISHA
// Order placed, tracking TRK-ISHA
```

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Complex library/subsystem ko simple API chahiye | Facade 'God class' ban jaaye jisme saara business logic ho |
| Layers: controller sirf service facade ko call kare | Subsystem pehle se simple hai |

## Real world mein kahan dikhta hai

- jQuery `$('#id').hide()` – DOM APIs ka facade
- AWS SDK high-level clients
- Service layer in Node apps (`OrderService.placeOrder`)
- `fetch` wrapper `api.get('/users')`

## Silly doubts (koi sawaal chhota nahi hota)

::: details Facade ke baad bhi andar ki classes directly use kar sakte hain?
Haan. Facade sirf aasaan rasta deta hai, rokta nahi. Advanced users subsystems seedha use kar sakte hain.
:::

::: details Facade aur Mediator?
Facade: client → subsystem, ek taraf simplify. Mediator: kai objects ke **aapas** ke communication ko beech mein le aata hai.
:::

## Interview questions

1. **Facade kab use karoge?**  
   To provide a simple, unified entry point to a complex set of subsystems, reducing client coupling.

## Quick quiz

1. Facade ka main kaam?  
   **A.** Interface convert · **B.** Complex system ka simple interface · **C.** Ek instance · **D.** Clone
2. Facade ka khatra?  
   **A.** Bahut chhota · **B.** God class ban sakta hai · **C.** Slow · **D.** Memory leak

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
