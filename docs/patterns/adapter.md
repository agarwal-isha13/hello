# Adapter

<p class="lead">Structural pattern · galat shape wale ko sahi shape mein fit karo</p>

::: tip Ek line mein
Ek class ka interface tumhare code ke expected interface se match nahi karta – beech mein **adapter** lagao jo translate kare.
:::

**Real-life:** Travel adapter: Indian plug, UK socket. Adapter beech mein lagao – na plug badla, na socket.

## Picture – UML class diagram

```mermaid
classDiagram
  class PaymentGateway {
    <<interface>>
    +pay(amountInRupees number) string
  }
  class LegacyStripeSdk {
    +makeCharge(cents number, currency string) object
  }
  class StripeAdapter {
    -sdk LegacyStripeSdk
    +pay(amountInRupees number) string
  }
  PaymentGateway <|.. StripeAdapter
  StripeAdapter --> LegacyStripeSdk : wraps
  Checkout --> PaymentGateway
```

## Flow – runtime par kya hota hai

```mermaid
flowchart LR
  A["Checkout calls pay(500)"] --> B["StripeAdapter"]
  B -- "convert ₹ to paise, rename method" --> C["sdk.makeCharge(50000, 'INR')"]
  C -- "{ ok: true, ref }" --> B
  B -- "'Paid ₹500 (ref)'" --> A
```

## Code (TypeScript)

```ts
// Hamara app ye interface expect karta hai
interface PaymentGateway {
  pay(amountInRupees: number): string;
}

// Third-party SDK – hum isse badal nahi sakte
class LegacyStripeSdk {
  makeCharge(amountInPaise: number, currency: string) {
    return { ok: true, ref: `ch_${amountInPaise}_${currency}` };
  }
}

// Adapter
class StripeAdapter implements PaymentGateway {
  constructor(private sdk: LegacyStripeSdk) {}

  pay(amountInRupees: number): string {
    const res = this.sdk.makeCharge(amountInRupees * 100, "INR");  // translate
    return res.ok ? `Paid ₹${amountInRupees} (${res.ref})` : "Failed";
  }
}

class RazorpayGateway implements PaymentGateway {
  pay(amount: number) { return `Paid ₹${amount} via Razorpay`; }
}

function checkout(gateway: PaymentGateway, total: number) {
  return gateway.pay(total);
}

console.log(checkout(new StripeAdapter(new LegacyStripeSdk()), 500)); // Paid ₹500 (ch_50000_INR)
console.log(checkout(new RazorpayGateway(), 500));                     // Paid ₹500 via Razorpay
```

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Third-party / legacy code ka interface alag hai | Dono sides tumhare control mein hain – seedha interface theek karo |
| Ek library baad mein badal sakti hai – apna interface rakho, adapter badlo | Adapter ke andar business logic bharna |

## Real world mein kahan dikhta hai

- Axios/fetch wrappers (`httpClient.get()`)
- ORMs – alag databases ko ek API
- Payment / SMS provider wrappers
- React: old class component ko hook se wrap karna

## Silly doubts (koi sawaal chhota nahi hota)

::: details Adapter aur Facade mein kya fark?
Adapter interface **badalta** hai taaki fit ho. Facade complex system ke upar ek **simple** interface deta hai.
:::

::: details Adapter ke andar logic kitna ho?
Sirf translation (naam, units, format). Business rules nahi.
:::

::: details Object adapter vs class adapter?
Object adapter (composition – SDK ko wrap) JS mein standard. Class adapter (inheritance) kam use hota hai.
:::

## Interview questions

1. **Adapter pattern ka example do.**  
   Wrapping a third-party payment SDK behind our own PaymentGateway interface, converting units and method names.

## Quick quiz

1. Adapter ka kaam?  
   **A.** Naya feature · **B.** Incompatible interface ko compatible banana · **C.** Ek object · **D.** Caching
2. Adapter usually kaise banta hai?  
   **A.** Inheritance · **B.** Composition (wrap) · **C.** Singleton · **D.** Static

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
