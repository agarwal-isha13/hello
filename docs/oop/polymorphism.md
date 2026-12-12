# Polymorphism

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  C["checkout(payment, 1000)"] --> P["payment.processPayment(1000)"]
  P --> U["UpiPayment → 'Paid via UPI'"]
  P --> K["CardPayment → 'Paid via Card'"]
  P --> W["WalletPayment → 'Paid via Wallet'"]
  N["New method? Add a class. checkout() never changes."]
```


**Poly = many, Morph = forms. Polymorphism = same method/interface, different behaviour.**

Real-life: ek person ghar par daughter, office mein employee, friends ke saath friend. Person same, behaviour alag.

### Method overriding se polymorphism

```js
class Animal {
  makeSound() { return "Animal makes a sound"; }
}
class Dog extends Animal {
  makeSound() { return "Dog barks"; }
}
class Cat extends Animal {
  makeSound() { return "Cat meows"; }
}

const animals = [new Dog(), new Cat(), new Animal()];
animals.forEach(a => console.log(a.makeSound()));
// Dog barks
// Cat meows
// Animal makes a sound
```

### Real-world example – Payment system

```js
class UpiPayment {
  processPayment(amount) { return `Paid ${amount} through UPI`; }
}
class CardPayment {
  processPayment(amount) { return `Paid ${amount} through Card`; }
}
class WalletPayment {
  processPayment(amount) { return `Paid ${amount} through Wallet`; }
}

function checkout(paymentMethod, amount) {
  return paymentMethod.processPayment(amount);
}

console.log(checkout(new UpiPayment(), 1000));   // Paid 1000 through UPI
console.log(checkout(new CardPayment(), 2000));  // Paid 2000 through Card
console.log(checkout(new WalletPayment(), 500)); // Paid 500 through Wallet
```

`checkout()` ko nahi pata payment kaunsa hai. Usse bas itna chahiye ki object ke paas `processPayment()` ho. Naya payment method add karna ho toh `checkout()` change nahi hota.

**Duck typing:** "Agar wo duck jaisa chalta hai aur duck jaisa bolta hai, toh duck hi hai." JavaScript mein object ki class nahi, uske methods matter karte hain. Upar teen classes ka koi common parent nahi hai, phir bhi polymorphism kaam kar raha hai.

### Types of Polymorphism

| Type | Meaning | JavaScript |
|---|---|---|
| Compile-time (overloading) | Same name, different parameters | Built-in support nahi |
| Runtime (overriding) | Behaviour runtime par decide | Haan |

### Method Overloading in JavaScript

```js
class Calculator {
  add(a, b)    { return a + b; }
  add(a, b, c) { return a + b + c; }  // ye upar wale ko overwrite kar deta hai
}

console.log(new Calculator().add(10, 20)); // NaN  (c is undefined)
```

**Alternatives:**

```js
class Calculator {
  // 1. Rest parameters
  add(...numbers) {
    return numbers.reduce((total, n) => total + n, 0);
  }

  // 2. Type checks / options object
  area(shape) {
    if (shape.type === "circle") return Math.PI * shape.r ** 2;
    if (shape.type === "rect")   return shape.w * shape.h;
    throw new Error("Unknown shape");
  }
}

const calc = new Calculator();
console.log(calc.add(10, 20));      // 30
console.log(calc.add(10, 20, 30));  // 60
console.log(calc.area({ type: "rect", w: 2, h: 5 })); // 10
```

> TypeScript mein **overload signatures** likh sakte ho, par implementation phir bhi ek hi function hota hai.

**Interview questions – Polymorphism**

- **Q: What is polymorphism?** Different objects respond to the same method call with their own implementation.
- **Q: Does JS support method overloading?** Not signature-based. The later definition replaces the earlier one. Use rest params, default params or argument checks.
- **Q: What is duck typing?** An object is suitable based on the methods/properties it has, not its declared class.


## Silly doubts (koi sawaal chhota nahi hota)

::: details Polymorphism ke liye inheritance zaroori hai?
JS mein nahi. Duck typing se bhi chalta hai – bas same method naam hona chahiye. TypeScript mein interface use karo.
:::

::: details Overloading JS mein kyun nahi?
JS function signature (parameters ki ginti/type) se function choose nahi karti. Last definition jeet-ti hai.
:::

::: details if/else lagake bhi to same kaam ho jaata hai?
Ho jaata hai, par har naye type par wahi function badalna padta hai. Polymorphism se naya type = nayi class, purana code safe (Open/Closed).
:::
