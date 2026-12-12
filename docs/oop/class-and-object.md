# Class, object, constructor, new

## Flowchart – ek nazar mein

```mermaid
flowchart LR
  C["class Employee (blueprint)"] -- "new Employee('Isha')" --> O1["employee1 object"]
  C -- "new Employee('Rahul')" --> O2["employee2 object"]
  O1 -. "shares methods via prototype" .- C
  O2 -. "shares methods via prototype" .- C
```


## Object kya hai?

Object JavaScript ka fundamental data structure hai jo data ko **key: value** pairs mein store karta hai.

```js
const employee = {
  name: "Isha",
  age: 24,
  role: "Full Stack Developer",
  introduce() {
    console.log(`My name is ${this.name}`);
  }
};

console.log(employee.name);     // Isha  (dot notation)
console.log(employee["role"]);  // Full Stack Developer (bracket notation)
employee.introduce();           // My name is Isha
```

`this.name` current object ki `name` property ko refer karta hai. (`this` ko Part 2 mein detail mein padhenge.)

## Class kya hai?

**Class = Blueprint (naksha).** Ek blueprint se bahut saare objects ban sakte hain, jaise ek building plan se kai buildings.

```js
class Employee {
  constructor(name, age, role) {
    this.name = name;
    this.age = age;
    this.role = role;
  }

  introduce() {
    console.log(`My name is ${this.name}`);
  }
}

const employee1 = new Employee("Isha", 24, "Developer");
const employee2 = new Employee("Rahul", 26, "Tester");

employee1.introduce(); // My name is Isha
employee2.introduce(); // My name is Rahul
```

**Line-by-line:**

- `class Employee` – Employee naam ki class banayi.
- `constructor(name, age, role)` – object bante waqt automatically chalta hai.
- `this.name = name` – aayi hui value ko current object mein store kiya.
- `new Employee("Isha", ...)` – blueprint se actual object (instance) bana.

| Class | Object |
|---|---|
| Blueprint | Actual instance |
| Structure define karti hai | Actual data hold karta hai |
| `Employee` | `employee1` |

> **Interview:** Is a class an object in JavaScript? Technically yes – classes are first-class values (actually special functions). But in OOP terms we distinguish the class definition from its instances.

## Constructor

Constructor ek special method hai jo `new` ke through instance bante waqt object ko **initialize** karta hai.

```js
class User {
  constructor(name, email) {
    this.name = name;
    this.email = email;
  }
}

const user1 = new User("Isha", "isha@gmail.com");
console.log(user1.name);  // Isha
console.log(user1.email); // isha@gmail.com
```

**Important points:**

- Naam exactly `constructor` hota hai, aur ek class mein sirf **ek** constructor ho sakta hai.
- Constructor nahi likha toh JavaScript default constructor de deti hai.
- Constructor agar explicitly koi **object** return kare toh `new` wahi object return karega; primitive return ignore hota hai.

## `new` keyword internally kya karta hai?

```js
const user = new User("Isha", "isha@gmail.com");
```

1. Ek naya empty object banta hai.
2. Us object ka internal prototype `User.prototype` se link hota hai.
3. Constructor `this` = naya object ke saath chalta hai.
4. Constructor ne koi object return nahi kiya, toh naya object return hota hai.

```js
// new ka simple manual version (interview favourite)
function myNew(Constructor, ...args) {
  const obj = Object.create(Constructor.prototype); // step 1 + 2
  const result = Constructor.apply(obj, args);       // step 3
  return result !== null && typeof result === "object" ? result : obj; // step 4
}

function Person(name) { this.name = name; }
const p = myNew(Person, "Isha");
console.log(p.name);                 // Isha
console.log(p instanceof Person);    // true
```


## Silly doubts (koi sawaal chhota nahi hota)

::: details Class ke bina object ban sakta hai?
Haan. Object literal { } se. Class tab chahiye jab same shape ke bahut objects banane hon.
:::

::: details Constructor zaroori hai?
Nahi. Na likho toh JS khaali default constructor de deti hai.
:::

::: details Ek class mein do constructor ho sakte hain?
Nahi, SyntaxError. Alag tareeke chahiye toh default parameters ya static factory methods (User.fromJSON) use karo.
:::

::: details this.name = name mein dono name alag hain?
Haan. Left wala object ki property hai, right wala constructor ka parameter.
:::

::: details Class ka naam capital kyun?
Convention. Dekhte hi pata chale ki ye class hai aur new ke saath use hogi.
:::


## Quick quiz

1. new keyword kitne steps karta hai?  
   **A.** 1 · **B.** 2 · **C.** 4 · **D.** 6
2. Class methods kahan store hote hain?  
   **A.** Har object mein · **B.** ClassName.prototype par · **C.** Global scope mein · **D.** Constructor mein

::: details Answers (click to open)
1 → **C** – Empty object, prototype link, constructor run, return.  
2 → **B**
:::
