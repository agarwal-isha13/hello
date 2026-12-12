# Factory Method

<p class="lead">Creational pattern · object banane ka kaam ek jagah</p>

::: tip Ek line mein
Object **kaunsi class** ka banega ye decide karna caller se hata ke ek **factory** (method/class) ko de do. Caller sirf maangta hai, banata nahi.
:::

**Real-life:** Pizza shop. Tum bolti ho 'Margherita do' – kitchen decide karta hai kaise banana hai. Tumhe oven nahi chalana padta.

## Picture – UML class diagram

```mermaid
classDiagram
  class Notifier {
    <<interface>>
    +send(msg string) string
  }
  class EmailNotifier
  class SmsNotifier
  class PushNotifier
  class NotifierFactory {
    +create(channel string)$ Notifier
  }
  Notifier <|.. EmailNotifier
  Notifier <|.. SmsNotifier
  Notifier <|.. PushNotifier
  NotifierFactory ..> Notifier : creates
  Client ..> NotifierFactory
```

## Flow – runtime par kya hota hai

```mermaid
flowchart TD
  A["Client: NotifierFactory.create('sms')"] --> B{"channel?"}
  B -- email --> C["new EmailNotifier()"]
  B -- sms --> D["new SmsNotifier()"]
  B -- push --> E["new PushNotifier()"]
  C --> F["Return as Notifier interface"]
  D --> F
  E --> F
  F --> G["Client calls send() – doesn't know the class"]
```

## Problem – pattern ke bina

```ts
// Har jagah ye if-else copy ho raha hai 😟
function notifyUser(channel: string, msg: string) {
  if (channel === "email") { /* new EmailNotifier() ... */ }
  else if (channel === "sms") { /* new SmsNotifier() ... */ }
  // naya channel = har file mein badlaav
}
```

## Code (TypeScript)

```ts
interface Notifier {
  send(msg: string): string;
}

class EmailNotifier implements Notifier { send(m: string) { return `📧 Email: ${m}`; } }
class SmsNotifier implements Notifier { send(m: string) { return `📱 SMS: ${m}`; } }
class PushNotifier implements Notifier { send(m: string) { return `🔔 Push: ${m}`; } }

type Channel = "email" | "sms" | "push";

class NotifierFactory {
  private static registry: Record<Channel, () => Notifier> = {
    email: () => new EmailNotifier(),
    sms: () => new SmsNotifier(),
    push: () => new PushNotifier(),
  };

  static create(channel: Channel): Notifier {
    return this.registry[channel]();
  }
}

// Client code – kisi concrete class ka naam nahi!
const channels: Channel[] = ["email", "sms", "push"];
for (const c of channels) {
  console.log(NotifierFactory.create(c).send("Order shipped"));
}
// 📧 Email: Order shipped
// 📱 SMS: Order shipped
// 🔔 Push: Order shipped
```

### Classic GoF version – subclass decide karti hai

```ts
interface Transport { deliver(): string; }
class Truck implements Transport { deliver() { return "Deliver by road 🚚"; } }
class Ship implements Transport { deliver() { return "Deliver by sea 🚢"; } }

abstract class Logistics {
  abstract createTransport(): Transport;     // ← factory method
  planDelivery() {
    return this.createTransport().deliver(); // common logic uses it
  }
}

class RoadLogistics extends Logistics { createTransport() { return new Truck(); } }
class SeaLogistics extends Logistics { createTransport() { return new Ship(); } }

console.log(new RoadLogistics().planDelivery()); // Deliver by road 🚚
console.log(new SeaLogistics().planDelivery());  // Deliver by sea 🚢
```

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Kaunsa object banega ye runtime/config par depend kare | Sirf ek hi class hai aur badalne wali nahi |
| Object creation complex hai aur kai jagah repeat ho raha hai | Simple `new` kaafi hai – factory sirf extra layer hogi |

## Real world mein kahan dikhta hai

- `document.createElement('div')`
- React.createElement
- Payment gateway choose karna (Razorpay/Stripe) config se
- Logger transports (console / file) banana

## Silly doubts (koi sawaal chhota nahi hota)

::: details Simple Factory aur Factory Method mein fark?
Simple factory = ek function/static method jisme if/map. Factory Method (GoF) = abstract method jise subclasses override karti hain. Interview mein dono ka naam lo.
:::

::: details Factory se OCP kaise follow hota hai?
Registry/map use karo – naya channel = map mein ek entry + nayi class. Client code nahi badalta.
:::

::: details Constructor hi kyun nahi?
Constructor sirf apni class ka object deta hai. Factory decide karke kisi bhi matching class ka object de sakti hai.
:::

## Interview questions

1. **Factory pattern kyun?**  
   Decouples clients from concrete classes and centralises creation logic.
2. **Factory Method vs Abstract Factory?**  
   Factory Method creates one product via an overridable method; Abstract Factory creates a family of related products.

## Quick quiz

1. Client ko kis cheez ka naam pata hota hai?  
   **A.** Concrete class · **B.** Interface + factory · **C.** Sab classes · **D.** Kuch nahi
2. `document.createElement` kis pattern ka example hai?  
   **A.** Singleton · **B.** Factory · **C.** Observer · **D.** Proxy

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
