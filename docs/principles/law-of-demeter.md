# Law of Demeter

## Flowchart – ek nazar mein

```mermaid
flowchart LR
  A["Order"] -- "✓ talk" --> B["customer"]
  B -. "✗ don't reach through" .-> C["wallet"]
  C -. "✗" .-> D["balance"]
  A2["Order"] -- "✓ customer.canPay(amount)" --> B2["Customer handles wallet itself"]
```

## Simple explanation

**"Sirf apne seedhe doston se baat karo, doston ke doston se nahi."** Ek object ko doosre object ke andar ghus ke uske andar ke object ko nahi chhedna chahiye.

Signal: lambi chain – `a.getB().getC().doSomething()` ("train wreck").

Real-life: Dukaandaar ko paise chahiye. Wo tumhari jeb se wallet nikaal ke paise nahi leta – tumse maangta hai, tum dete ho.

```ts
class Wallet {
  constructor(public balance: number) {}
}

class Customer {
  constructor(public wallet: Wallet) {}
}

// ❌ Violates Demeter – Shop knows Customer has a Wallet with a balance
class ShopBad {
  charge(c: Customer, amount: number) {
    if (c.wallet.balance < amount) throw new Error("Insufficient");
    c.wallet.balance -= amount;
  }
}

// ✅ Ask the customer; it handles its own wallet
class CustomerGood {
  constructor(private wallet: Wallet) {}
  pay(amount: number): boolean {
    if (this.wallet.balance < amount) return false;
    this.wallet.balance -= amount;
    return true;
  }
}

class Shop {
  charge(c: CustomerGood, amount: number) {
    return c.pay(amount) ? "Paid" : "Declined";
  }
}

const isha = new CustomerGood(new Wallet(500));
const shop = new Shop();
console.log(shop.charge(isha, 300)); // Paid
console.log(shop.charge(isha, 300)); // Declined
```

Ab Wallet ki jagah UPI aaye – sirf `CustomerGood` badlega, `Shop` nahi.

## Allowed calls (method ke andar)

1. Khud ke methods (`this.x()`)
2. Parameters ke methods
3. Jo objects method ne khud banaye
4. Apne fields (direct components)

## "Tell, don't ask"

Data maang ke decision khud mat lo – object ko **bolo** kya karna hai.

```ts
// ❌ ask: if (account.getBalance() > amount) account.setBalance(account.getBalance() - amount)
// ✅ tell: account.withdraw(amount)
```

> **Exception:** Fluent APIs aur data chaining (`arr.map().filter()`, `query.where().orderBy()`) Demeter todte nahi – ye same type ke objects par chain hai, kisi ke andar ghusna nahi.

## Silly doubts (koi sawaal chhota nahi hota)

::: details Optional chaining (a?.b?.c) Demeter todta hai?
Syntax nahi, design dekho. Agar code kisi doosre object ki andar ki structure par depend hai, toh haan.
:::

::: details Har chain bura hai?
Nahi. `user.address.city` jaisa plain data (DTO) padhna theek hai. Problem tab hai jab andar ke objects ka behaviour/state bahar se chheda jaaye.
:::

## Quick quiz

1. `order.getCustomer().getWallet().deduct(10)` – kya problem hai?  
   **A.** Koi nahi · **B.** Law of Demeter violation · **C.** LSP · **D.** DRY
2. 'Tell, don't ask' ka matlab?  
   **A.** Getters zyada · **B.** Object ko kaam bolo, uska data nikaal ke khud decide mat karo · **C.** Sab public · **D.** Comments likho

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
