# Why TypeScript for LLD

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["LLD interview / real project"] --> B{"Need contracts between classes?"}
  B -- yes --> C["interface / abstract class"]
  C --> D["Plain JS has no interfaces"]
  D --> E["TypeScript checks contracts before code runs"]
  E --> F["Mistakes caught at compile time"]
```

## Simple explanation

LLD ka matlab hai **classes aur unke contracts** design karna: "Har payment method ke paas `pay()` hoga", "Har notifier ke paas `send()` hoga".

Plain JavaScript mein ye contract sirf dimaag mein hota hai. **TypeScript** in contracts ko code mein likhne deta hai – aur galti hone par **run karne se pehle** error de deta hai.

Real-life: Building ka naksha (blueprint). JavaScript = bina naksha ke ghar banana. TypeScript = naksha pehle, phir eent. Galat deewar naksha dekh ke hi pakdi jaati hai.

## Same code, JS vs TS

```ts
interface PaymentMethod {
  pay(amount: number): string;
}

class UpiPayment implements PaymentMethod {
  pay(amount: number) {
    return `Paid ${amount} via UPI`;
  }
}

// class CardPayment implements PaymentMethod {}
// ❌ Error: Class 'CardPayment' incorrectly implements interface 'PaymentMethod'.
//    Property 'pay' is missing.

function checkout(method: PaymentMethod, total: number) {
  return method.pay(total);
}

console.log(checkout(new UpiPayment(), 500)); // Paid 500 via UPI
// checkout(new UpiPayment(), "500");          // ❌ Error: string is not assignable to number
```

## TypeScript run kaise karein

```bash
npm i -D typescript tsx        # ek baar
npx tsx file.ts                # seedha run (sabse aasaan)
npx tsc --noEmit file.ts       # sirf type-check
```

Ya browser mein **typescriptlang.org/play** (TS Playground) – kuch install nahi karna.

## Is section mein kya hai

| Page | Kyun zaroori hai LLD ke liye |
|---|---|
| Types & inference | Har variable/parameter ka sahi type |
| Interfaces vs type aliases | Contracts likhna |
| Generics | Reusable classes: `Repository<T>`, `Cache<K, V>` |
| Enums & union literals | Status, vehicle type, state machines |
| Access modifiers | `private`, `protected`, `readonly` – encapsulation |
| Abstract classes | Common code + contract |
| Utility types | `Partial`, `Pick`, `Omit` – DTOs aur updates |

## Silly doubts (koi sawaal chhota nahi hota)

::: details Interview mein JS likhun ya TS?
LLD round mein TS (ya Java) best hai, kyunki interfaces aur access modifiers dikha sakti ho. Interviewer se pooch lo – mostly TS allowed hota hai.
:::

::: details TypeScript browser mein chalta hai?
Nahi. TS pehle JS mein compile hota hai, phir JS chalta hai. Types sirf likhne ke waqt madad karte hain, runtime par gayab ho jaate hain.
:::

::: details TS seekhne se pehle JS pakki honi chahiye?
Haan. TS = JS + types. Closures, this, prototype sab waise hi rehte hain.
:::

::: details Types likhna time waste nahi hai?
Chhote script mein shayad. Bade project mein types documentation bhi hain aur bugs bhi pakadte hain – time bachate hain.
:::
