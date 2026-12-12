# Object creation & instanceof

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Naya object chahiye"] --> B{"Bahut saare same shape ke?"}
  B -- yes --> C["class + new"]
  B -- no --> D{"Specific prototype chahiye?"}
  D -- yes --> E["Object.create(proto)"]
  D -- no --> F{"Pure dictionary, koi inherited key nahi?"}
  F -- yes --> G["Object.create(null) ya Map"]
  F -- no --> H["Object literal { }"]
```


## Object Creation – 5 tareeke

```js
// 1. Object literal (most common)
const u1 = { name: "Isha" };

// 2. Constructor function
function User(name) { this.name = name; }
const u2 = new User("Isha");

// 3. ES6 class
class UserC { constructor(name) { this.name = name; } }
const u3 = new UserC("Isha");

// 4. Object.create (explicit prototype)
const userProto = { greet() { return "Hello"; } };
const u4 = Object.create(userProto);
u4.name = "Isha";

// 5. Object constructor (rarely used)
const u5 = new Object();
u5.name = "Isha";
```

### `Object.create()` vs `new`

| `Object.create(proto)` | `new Constructor()` |
|---|---|
| Diye hue prototype ke saath object | Constructor ke `prototype` se link |
| Constructor nahi chalta | Constructor chalta hai |
| Explicit prototype control | Class/constructor based |

### `Object.create(null)` – bina prototype ka object

```js
const dict = Object.create(null);
dict.apple = 10;
console.log(Object.getPrototypeOf(dict)); // null
console.log(dict.toString);               // undefined – no inherited methods
```

Use: pure dictionary / map jahan `toString`, `__proto__` jaise inherited keys se clash na ho. (Aaj kal `Map` bhi achha option hai.)

## `instanceof`

`obj instanceof C` check karta hai: kya `C.prototype` object ki prototype chain mein kahin hai?

```js
class Employee {}
class Manager extends Employee {}

const m = new Manager();
console.log(m instanceof Manager);  // true
console.log(m instanceof Employee); // true  (chain mein hai)
console.log(m instanceof Object);   // true

const animal = {};
const dog = Object.create(animal);
console.log(dog instanceof Object);  // true
console.log(animal.isPrototypeOf(dog)); // true – plain objects ke liye ye use karo
```

> **Senior point:** `instanceof` sirf prototype chain check karta hai. Prototype change karo toh result badal jaata hai. Alag iframe/realm ke arrays ke liye `Array.isArray()` use karo, `instanceof Array` nahi.

## freeze / seal / preventExtensions (short)

| Method | Add | Update | Delete |
|---|---|---|---|
| `Object.freeze` | No | No | No |
| `Object.seal` | No | Yes | No |
| `Object.preventExtensions` | No | Yes | Yes |

```js
const user = Object.freeze({ name: "Isha" });
user.name = "Rahul";
console.log(user.name); // Isha (strict mode mein TypeError)
```

> Teeno **shallow** hain. Nested objects automatically freeze nahi hote. Detail Part 3.2 (Immutability) mein.

**Prototype protection:** `Object.freeze(Object.prototype)` likhne se koi bhi shared prototype ko modify nahi kar paayega – ye prototype pollution ke against ek hardening step hai (app start par, carefully).


## Silly doubts (koi sawaal chhota nahi hota)

::: details Object literal aur new Object() mein fark?
Result same hai. Literal chhota, fast aur sab use karte hain.
:::

::: details instanceof plain objects par kaam karta hai?
instanceof ko right side par function/class chahiye. Plain objects ke liye proto.isPrototypeOf(obj) use karo.
:::

::: details Map aur object mein kab kya?
Keys dynamic hon, bahut add/delete ho, ya keys string nahi (objects) – Map. Fixed shape wala data – object.
:::
