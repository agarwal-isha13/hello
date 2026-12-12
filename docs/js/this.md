# The this keyword

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A{"Arrow function?"} -- yes --> R1["this = surrounding code ka this"]
  A -- no --> B{"Called with new?"}
  B -- yes --> R2["this = naya object"]
  B -- no --> C{"call / apply / bind?"}
  C -- yes --> R3["this = diya gaya object"]
  C -- no --> D{"obj.method()?"}
  D -- yes --> R4["this = obj"]
  D -- no --> R5["undefined (strict) / global (old scripts)"]
```


## `this` keyword

**Normal function mein `this` ki value is baat par depend karti hai ki function kaise call hua – kahan likha gaya, us par nahi.**

### Case 1: Object method

```js
const employee = {
  name: "Isha",
  showName() { console.log(this.name); }
};
employee.showName(); // Isha – this = employee (dot ke left wala object)
```

### Case 2: Standalone function

```js
function show() {
  console.log(this);
}
show();
```

- Strict mode (ES modules, classes): `this = undefined`
- Non-strict browser script: `this = window` (global object)
- Non-strict Node.js: `this = globalThis`

### Case 3: Constructor

```js
function User(name) { this.name = name; }
const user1 = new User("Isha");
console.log(user1.name); // Isha – this = naya object
```

### Case 4: Class method

```js
class User {
  constructor(name) { this.name = name; }
  greet() { console.log(this.name); }
}
const user = new User("Isha");
user.greet();          // Isha

const greet = user.greet;
// greet();            // TypeError: Cannot read properties of undefined
                       // (class body strict mode mein hoti hai)
```

### Case 5: Event handler (browser)

```js
button.addEventListener("click", function () {
  console.log(this); // the button element
});
```

### `this` decide karne ka order (interview trick)

1. `new` se call hua? → `this` = naya object
2. `call/apply/bind` se? → `this` = diya gaya object
3. `obj.method()` se? → `this` = obj
4. Plain call? → `undefined` (strict) / global (non-strict)
5. Arrow function? → upar ke rules lagte hi nahi; surrounding scope ka `this`

### Common bug: callback mein `this` lose hona

```js
const user = {
  name: "Isha",
  greet() {
    setTimeout(function () {
      console.log(this.name); // undefined – normal callback ka this user nahi
    }, 1000);
  }
};
```

**Fix 1 – arrow function:**

```js
const user = {
  name: "Isha",
  greet() {
    setTimeout(() => {
      console.log(this.name); // Isha – arrow ne greet() ka this liya
    }, 1000);
  }
};
user.greet();
```

**Fix 2 – bind:** `setTimeout(function () { ... }.bind(this), 1000);`


## Silly doubts (koi sawaal chhota nahi hota)

::: details this function likhte waqt decide hota hai ya call karte waqt?
Normal function mein call karte waqt. Arrow function mein likhte waqt (surrounding scope se).
:::

::: details Object ka naam seedha kyun nahi likhte, this kyun?
Kyunki ek hi method bahut saare objects use karte hain (prototype par). this batata hai ki abhi kaunsa object call kar raha hai.
:::

::: details Arrow function ko object method banana galat hai?
Usually haan, kyunki tab this object nahi hoga. Callbacks ke andar arrow use karo.
:::

::: details React class components mein bind kyun karte the?
Event handler callback ban ke jaata tha aur this lose ho jaata tha. bind ya class field arrow se fix karte the.
:::
