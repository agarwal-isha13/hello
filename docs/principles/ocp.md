# O – Open / Closed

## Meaning

**Class extension ke liye open, modification ke liye closed.** Naya behaviour jodna ho toh **nayi class likho**, purani tested class mat chhedo.

Real-life: Mobile mein naya app install karte ho, phone ka operating system dobara nahi likhte. Phone "apps ke liye open" hai, "OS badalne ke liye closed".

## Flowchart

<div class="diagram">
<div class="row"><div class="bx good">Checkout<br><small>sirf interface jaanta hai</small></div></div>
<div class="down">▼ uses</div>
<div class="row"><div class="bx iface">«interface» DiscountStrategy<br><small>apply(price): number</small></div></div>
<div class="up">▲ implements ▲</div>
<div class="row">
<div class="bx">NoDiscount</div>
<div class="bx">FestiveDiscount</div>
<div class="bx">StudentDiscount</div>
<div class="bx dashed">+ NewDiscount<br><small>sirf nayi class jodo</small></div>
</div>
</div>

## Bad code

```ts
class DiscountCalculator {
  calculate(price: number, type: string): number {
    if (type === "festive") return price * 0.8;
    if (type === "student") return price * 0.9;
    if (type === "employee") return price * 0.7;
    return price;
    // Naya discount = is function mein ek aur if. Har baar tested code chhedna padta hai.
  }
}
```

## Good code (Strategy pattern)

```ts
interface DiscountStrategy {
  apply(price: number): number;
}

class NoDiscount implements DiscountStrategy {
  apply(price: number) { return price; }
}

class FestiveDiscount implements DiscountStrategy {
  apply(price: number) { return price * 0.8; }
}

class StudentDiscount implements DiscountStrategy {
  apply(price: number) { return price * 0.9; }
}

class Checkout {
  total(price: number, discount: DiscountStrategy): number {
    return discount.apply(price);
  }
}

const checkout = new Checkout();
console.log(checkout.total(1000, new FestiveDiscount())); // 800
console.log(checkout.total(1000, new StudentDiscount())); // 900

// Kal naya discount aaya? Sirf ye likho – Checkout ko touch kiye bina:
class EmployeeDiscount implements DiscountStrategy {
  apply(price: number) { return price * 0.7; }
}
console.log(checkout.total(1000, new EmployeeDiscount())); // 700
```

> **Signal:** Ek hi `type` par baar-baar `if/else` ya `switch` dikhe, aur har naye type par wahi function badalna pade – OCP toot raha hai. Polymorphism (interface + classes) se theek karo.

## Node.js scenario

Payment gateways: Razorpay, Stripe, PayPal. `PaymentGateway` interface banao, har gateway ek class. Naya gateway = nayi class + config mein ek entry.


## Silly doubts (koi sawaal chhota nahi hota)

::: details Kya kabhi bhi purani class edit nahi kar sakte?
Bug fix ke liye edit karo. OCP ka matlab: naya feature jodne ke liye purana tested logic baar-baar mat chhedo.
:::

::: details Har if/else OCP violation hai?
Nahi. Problem tab hai jab same type-switch kai jagah repeat ho aur har naye type par sab jagah badalna pade.
:::

::: details OCP kaunse patterns se aata hai?
Strategy, Decorator, Factory, plugin architecture.
:::
