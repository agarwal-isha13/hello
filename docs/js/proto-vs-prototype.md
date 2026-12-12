# __proto__ vs prototype

## Flowchart – ek nazar mein

```mermaid
flowchart LR
  F["function Employee"] -- ".prototype" --> P["Employee.prototype (login, constructor)"]
  I["employee1 = new Employee()"] -- "[[Prototype]] / __proto__" --> P
  P -- "[[Prototype]]" --> O["Object.prototype"]
  O --> N["null"]
```


## `__proto__` vs `prototype`

Naam similar, kaam alag:

- **`prototype`** – constructor function / class ki property. Jo instances `new` se banenge, unka prototype yahi object hoga.
- **`__proto__`** – kisi bhi object ka apna prototype access karne ka **legacy** accessor.

```js
function Employee(name) {
  this.name = name;
}

Employee.prototype.login = function () {
  console.log(`${this.name} logged in`);
};

const employee1 = new Employee("Isha");
employee1.login(); // Isha logged in

console.log(Employee.prototype === Object.getPrototypeOf(employee1)); // true
console.log(Employee.prototype === employee1.__proto__);              // true
```

```text
Employee (function)
   │ .prototype
   ▼
Employee.prototype  { login() , constructor: Employee }
   ▲
   │ [[Prototype]]  (employee1.__proto__)
employee1  { name: "Isha" }
```

| `prototype` | `__proto__` |
|---|---|
| Constructor function / class ki property | Har object ka prototype accessor |
| Instances ka prototype define karta hai | Existing object ka prototype padhta/set karta hai |
| `Employee.prototype` | `employee1.__proto__` |

> **Senior tip:** `__proto__` ki jagah `Object.getPrototypeOf()`, `Object.setPrototypeOf()` aur `Object.create()` use karo. (`setPrototypeOf` slow bhi hota hai – production code mein avoid karo.)

## Prototypal Inheritance

Ek object doosre object se uski prototype chain ke through properties inherit karta hai.

```js
const animal = {
  eat() { console.log("Animal is eating"); }
};

const dog = Object.create(animal);
dog.bark = function () { console.log("Dog is barking"); };

dog.eat();  // Animal is eating   (inherited)
dog.bark(); // Dog is barking     (own)
```

### Classical vs Prototypal

| Classical (Java) | Prototypal (JavaScript) |
|---|---|
| Class blueprint se object copy | Object doosre object ko **delegate** karta hai |
| Class compile-time fixed | Prototype runtime par bhi change ho sakta hai |
| `extends` class ko | Chain object se object tak |

### Shadowing

Child mein same naam ki property ho toh chain ki property "dhak" jaati hai:

```js
const parent = { greet() { return "Hi from parent"; } };
const child = Object.create(parent);
child.greet = () => "Hi from child";

console.log(child.greet()); // Hi from child  (own property shadows parent's)
```


## Silly doubts (koi sawaal chhota nahi hota)

::: details Har object ke paas .prototype hota hai?
Nahi. .prototype sirf functions/classes par hota hai. Har object ke paas ek hidden [[Prototype]] link hota hai (jise __proto__ se dekh sakte ho).
:::

::: details __proto__ use karna galat hai?
Galat nahi, par purana tareeka hai. Object.getPrototypeOf() aur Object.create() use karo.
:::

::: details Shadowing bug hai?
Nahi, feature hai. Child apna version rakh sakta hai. Bas dhyaan rakho ki galti se parent ka method chhup na jaaye.
:::
