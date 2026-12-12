# Classes internals & arrow vs normal

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["class User { greet() {} }"] --> B["typeof User === 'function'"]
  A --> C["greet stored on User.prototype"]
  D["new User()"] --> E["own data: this.name"]
  D -- "[[Prototype]]" --> C
```


## ES6 Classes Internals

```js
class Employee {
  constructor(name) { this.name = name; }
  login() { console.log(`${this.name} logged in`); }
}

const employee1 = new Employee("Isha");
employee1.login(); // Isha logged in

console.log(typeof Employee);                                          // "function"
console.log(Object.getPrototypeOf(employee1) === Employee.prototype);  // true
console.log(Object.hasOwn(employee1, "name"));                         // true
console.log(Object.hasOwn(employee1, "login"));                        // false
console.log(Object.hasOwn(Employee.prototype, "login"));               // true
```

**Matlab:**

- Class internally ek (special) function hai.
- `name` instance ki own property hai.
- `login` instance par nahi, **`Employee.prototype`** par stored hai – sab instances share karte hain.

### Prototype method vs Instance method vs Class field arrow

```js
class Employee {
  constructor(name) {
    this.name = name;
    this.showName = function () { console.log(this.name); }; // per instance
  }

  handleClick = () => console.log(this.name); // class field arrow: per instance, this fixed

  login() { console.log("Logged in"); }        // prototype: shared
}

const a = new Employee("A"), b = new Employee("B");
console.log(a.login === b.login);             // true
console.log(a.showName === b.showName);       // false
console.log(a.handleClick === b.handleClick); // false
```

| Method style | Kahan stored | Memory | `this` |
|---|---|---|---|
| `login() {}` | Prototype (shared) | 1 copy | Call-site |
| `this.fn = function` in constructor | Har instance | N copies | Call-site |
| `fn = () => {}` class field | Har instance | N copies | Hamesha instance (callbacks ke liye useful) |

> **Senior insight:** Class field arrow functions React class components aur event callbacks mein useful hain jab `this` fixed chahiye. Trade-off: har instance mein nayi copy.

## Arrow Function vs Normal Function

| Feature | Normal function | Arrow function |
|---|---|---|
| Own `this` | Haan, call-site se | Nahi, lexical (surrounding scope) |
| Own `arguments` | Haan | Nahi |
| Constructor (`new`) | Haan | Nahi (TypeError) |
| `prototype` property | Haan | Nahi |
| `call/apply/bind` se `this` | Change ho sakta hai | Change nahi hota |
| Object method ke liye | Achha | Usually galat |

```js
const user = {
  name: "Isha",
  normal() { return this.name; },
  arrow: () => this?.name           // this = module/global scope, user nahi
};
console.log(user.normal()); // Isha
console.log(user.arrow());  // undefined
```

### `arguments`

```js
function add() {
  console.log(arguments);          // [Arguments] { '0': 10, '1': 20, '2': 30 }
}
add(10, 20, 30);

const addArrow = (...numbers) => console.log(numbers); // [10, 20, 30]
addArrow(10, 20, 30);
```

Arrow mein `arguments` likha toh surrounding function ka `arguments` milega, ya koi na ho toh `ReferenceError`.

**Practical rule:**

- Object methods → normal method syntax
- Callbacks (setTimeout, map, promises) → arrow
- Constructors → class ya normal function


## Silly doubts (koi sawaal chhota nahi hota)

::: details Class sirf syntax sugar hai toh use kyun karein?
Kyunki cleaner hai aur safe bhi: new ke bina call nahi hoti, strict mode default hai, private # fields milte hain.
:::

::: details Class field arrow function hamesha use karun?
Nahi. Sirf tab jab method callback ban ke jaayega aur this fixed chahiye. Warna har object mein nayi copy banti hai.
:::

::: details Arrow function ke paas arguments kyun nahi?
Design se. Arrow chhote callbacks ke liye bana hai. ...args (rest) use karo.
:::
