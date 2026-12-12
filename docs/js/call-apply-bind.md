# call, apply, bind

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A{"Function abhi chalana hai?"} -- "no, baad mein" --> B["bind → naya function"]
  A -- yes --> C{"Arguments array mein hain?"}
  C -- yes --> D["apply(obj, [a, b])"]
  C -- no --> E["call(obj, a, b)"]
```


## `call()`, `apply()`, `bind()`

Teeno `Function.prototype` se aate hain. Kaam: function ko **explicitly** `this` dena.

```js
const user1 = { name: "Isha" };
const user2 = { name: "Rahul" };

function introduce(city, role) {
  console.log(`My name is ${this.name}, I live in ${city}, I am a ${role}`);
}
```

### `call()` – turant chalao, arguments alag-alag

```js
introduce.call(user1, "Delhi", "Developer");
// My name is Isha, I live in Delhi, I am a Developer
introduce.call(user2, "Mumbai", "Tester");
// My name is Rahul, I live in Mumbai, I am a Tester
```

### `apply()` – turant chalao, arguments array mein

```js
introduce.apply(user1, ["Delhi", "Developer"]);
// Same output

// Classic use:
const nums = [5, 1, 9];
console.log(Math.max.apply(null, nums)); // 9  (aaj kal: Math.max(...nums))
```

### `bind()` – turant nahi chalata, naya function return karta hai

```js
function greet(city) {
  console.log(`Hello ${this.name} from ${city}`);
}

const boundGreet = greet.bind({ name: "Isha" });
boundGreet("Delhi"); // Hello Isha from Delhi

// Partial application: arguments bhi pehle se fix kar sakte ho
const greetFromDelhi = greet.bind({ name: "Rahul" }, "Delhi");
greetFromDelhi();    // Hello Rahul from Delhi
```

**Practical use – lost `this` fix:**

```js
const user = {
  name: "Isha",
  greet() { console.log(this.name); }
};

const fn = user.greet;
fn();                          // undefined – this lost
const fixed = user.greet.bind(user);
fixed();                       // Isha
```

### Comparison

| | `call()` | `apply()` | `bind()` |
|---|---|---|---|
| Execute | Turant | Turant | Nahi – naya function deta hai |
| Arguments | `fn.call(obj, a, b)` | `fn.apply(obj, [a, b])` | `fn.bind(obj, a)` |
| Returns | Function ka result | Function ka result | Bound function |

> **Trick:** **A**pply = **A**rray. **C**all = **C**omma.

### Interview: apna `bind` likho

```js
Function.prototype.myBind = function (context, ...preset) {
  const fn = this;
  return function (...args) {
    return fn.apply(context, [...preset, ...args]);
  };
};

function hi(greeting) { return `${greeting}, ${this.name}`; }
const boundHi = hi.myBind({ name: "Isha" });
console.log(boundHi("Hello")); // Hello, Isha
```

> **Interview Q:** Arrow function ka `this` call/apply/bind se change ho sakta hai? **Nahi.** Arrow ka `this` lexical hai – ye methods use override nahi kar sakte.


## Silly doubts (koi sawaal chhota nahi hota)

::: details bind() do baar karein toh?
Pehla bind jeet-ta hai. Bound function ka this dobara nahi badalta.
:::

::: details Spread operator ke baad apply ki zaroorat hai?
Bahut kam. Math.max(...nums) likh sakte ho. Par interviews mein apply abhi bhi poocha jaata hai.
:::

::: details Arrow function par call() lagaye toh error aayega?
Error nahi, par this nahi badlega. Arguments pass ho jaayenge.
:::
