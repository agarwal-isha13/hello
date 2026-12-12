# What is OOP?

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Problem chhota script hai?"] -- yes --> B["Functions kaafi (procedural)"]
  A -- no --> C{"Bahut saari cheezein, apna data + behaviour?"}
  C -- yes --> D["OOP: classes / objects"]
  C -- "no, data transform" --> E["Functional style"]
```


## Programming Paradigm kya hota hai?

**Programming Paradigm = Code likhne ka style ya approach.**

Jaise ghar banane ke kai tareeke hote hain (ek-ek brick rakhna, ready-made blocks use karna, alag workers ko alag kaam dena), waise hi code likhne ke bhi alag approaches hote hain.

| Paradigm | Meaning |
|---|---|
| Procedural | Step-by-step instructions |
| Object-Oriented | Objects ke through programming |
| Functional | Pure functions ke through programming |
| Event-Driven | Events ke according code execute hona |

> **Interview question:** Is JavaScript an object-oriented language?
> **Answer:** Yes, JavaScript supports OOP, but it is a **multi-paradigm** language. It also supports functional, procedural and event-driven programming.

## Procedural Programming

Procedural programming mein instructions ko functions mein divide karte hain. Data aur functions **alag-alag** rehte hain.

```js
let studentName = "Isha";
let marks = 85;

function calculateResult(marks) {
  return marks >= 40 ? "Pass" : "Fail";
}

function displayStudent() {
  console.log("Name:", studentName);
  console.log("Marks:", marks);
  console.log("Result:", calculateResult(marks));
}

displayStudent();
// Name: Isha
// Marks: 85
// Result: Pass
```

**Problem:** 1,000 students ho jaayein toh data aur functions manage karna mushkil ho jaata hai. Koi bhi function kisi bhi variable ko change kar sakta hai.

> **Yaad rakho:** Procedural programming galat nahi hai. Small scripts aur simple operations ke liye ye best hai.

## Object-Oriented Programming (OOP)

**OOP ek approach hai jisme code ko Objects aur Classes ke around organize karte hain.** Object ke andar do cheezein hoti hain:

1. **Data** (properties)
2. **Behaviour** (methods)

Real-life example: Car. Properties: color, brand, speed. Behaviours: start, stop, brake.

```js
const car = {
  brand: "BMW",
  color: "Red",
  speed: 100,
  start() {
    console.log("Car started");
  },
  stop() {
    console.log("Car stopped");
  }
};

console.log(car.brand); // BMW
console.log(car.color); // Red
car.start();            // Car started
car.stop();             // Car stopped
```

> **Interview definition:** Object-Oriented Programming is a paradigm that organizes code around objects containing data (properties) and behaviour (methods). It helps build modular, reusable and maintainable applications.

### OOP kyun chahiye?

E-commerce app socho: Users, Products, Orders, Payments, Delivery. Har ek ki apni responsibility ho:

```js
class User    { login() {}  logout() {} }
class Product { addProduct() {}  updateProduct() {} }
class Order   { createOrder() {}  cancelOrder() {} }
class Payment { processPayment() {} }
```

**Benefits:** Reusability, Maintainability, Modularity, Encapsulation, Extensibility.

> **Senior insight:** OOP ka purpose har cheez ko class banana nahi hai. Purpose hai responsibilities ko properly organize karna, dependencies control karna aur code maintainable rakhna.

### Advantages vs Disadvantages

| Advantages | Disadvantages |
|---|---|
| Code reusability | Unnecessary complexity aa sakti hai |
| Better organization | Bahut saari classes manage karna mushkil |
| Encapsulation | Poor design se tight coupling |
| Easier maintenance | Har problem ke liye ideal nahi |

### OOP vs Procedural

| Procedural | OOP |
|---|---|
| Functions-oriented | Object-oriented |
| Data aur functions alag | Data aur behaviour ek saath |
| Reuse through functions | Reuse through objects, classes, composition |
| Simple workflows ke liye | Complex domain modelling ke liye |


## Silly doubts (koi sawaal chhota nahi hota)

::: details OOP seekhna zaroori hai jab React functional components use karta hai?
Haan. Backend (Node/NestJS), LLD interviews aur design patterns sab OOP thinking par chalte hain. React mein bhi composition aur encapsulation ke ideas hain.
:::

::: details JavaScript 'real' OOP language hai?
JavaScript OOP support karti hai, par prototype-based hai. Java/C++ class-based hain. Concepts same, andar ka mechanism alag.
:::

::: details Kya ek project mein procedural aur OOP dono mix kar sakte hain?
Haan, aur real projects yahi karte hain. Utility functions + domain classes.
:::

::: details Paradigm interview mein poochha jaata hai?
Haan, warm-up question ke roop mein: 'JS kaunsa paradigm hai?' Answer: multi-paradigm.
:::


## Quick quiz

1. JavaScript kaunsi language hai?  
   **A.** Sirf OOP · **B.** Sirf functional · **C.** Multi-paradigm · **D.** Sirf procedural
2. Object ke andar kya hota hai?  
   **A.** Sirf data · **B.** Sirf functions · **C.** Data (properties) + behaviour (methods) · **D.** Sirf classes

::: details Answers (click to open)
1 → **C** – JS OOP, functional aur procedural sab support karti hai.  
2 → **C**
:::
