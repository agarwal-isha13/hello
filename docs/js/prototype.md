# Prototype & prototype chain

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Read obj.prop"] --> B{"Own property?"}
  B -- yes --> C["Return value"]
  B -- no --> D["Go to prototype"]
  D --> E{"Prototype is null?"}
  E -- yes --> F["Return undefined"]
  E -- no --> B
```


## Prototype kya hai?

### Problem pehle samjho

1,000 employees hain, har ek ke paas `login()` method hai:

```js
const employee1 = { name: "Isha",  login() { console.log("Logged in"); } };
const employee2 = { name: "Rahul", login() { console.log("Logged in"); } };
```

Same code har object mein repeat ho raha hai. 1,000 objects = 1,000 copies of same function.

### Solution: Prototype

**Prototype ek object hai jisse doosra object properties aur methods inherit kar sakta hai.**

Easy language: object ke paas apna method nahi hai, toh JavaScript uske prototype mein dhoondhti hai.

Real-life: family ki common library. Isha aur Rahul dono ko same book chahiye – dono ko apni personal library ki zaroorat nahi, common library se le sakte hain.

```js
const employeePrototype = {
  login()  { console.log(`${this.name} logged in`); },
  logout() { console.log(`${this.name} logged out`); }
};

const employee1 = Object.create(employeePrototype);
employee1.name = "Isha";

const employee2 = Object.create(employeePrototype);
employee2.name = "Rahul";

employee1.login(); // Isha logged in
employee2.login(); // Rahul logged in
```

**Line-by-line:**

1. `employeePrototype` – common object jisme reusable methods hain.
2. `Object.create(employeePrototype)` – naya object banta hai jiska prototype `employeePrototype` hai.
3. `employee1.name = "Isha"` – `name` employee1 ki **own** property hai.
4. `employee1.login()` – pehle employee1 mein dhoondha, nahi mila, phir prototype mein mila, chal gaya.

### Own property vs Inherited property

```js
console.log(Object.hasOwn(employee1, "name"));  // true
console.log(Object.hasOwn(employee1, "login")); // false
console.log("login" in employee1);              // true (chain mein kahin bhi)
```

| Property | Kahan hai | `Object.hasOwn` |
|---|---|---|
| `name` | employee1 khud | true |
| `login` | employeePrototype | false |

> Modern JS mein `Object.hasOwn(obj, key)` prefer karo, `obj.hasOwnProperty(key)` ki jagah. (Agar object `Object.create(null)` se bana ho toh `hasOwnProperty` exist hi nahi karta.)

> **Interview point:** JavaScript fundamentally **prototype-based** hai. ES6 classes bhi internally prototypes hi use karti hain – classes sirf cleaner syntax hain.

## Prototype Chain

Agar prototype mein bhi property na mile toh? JavaScript prototype ke prototype mein dhoondhti hai, aur aage... Isi sequence ko **Prototype Chain** kehte hain.

Real-life: tumhare paas book nahi → family library → community library → city library. Kahin mil gayi toh ruk jao; kahin nahi mili toh "not found".

```js
const grandParent = { country: "India" };

const parent = Object.create(grandParent);
parent.city = "Delhi";

const child = Object.create(parent);
child.name = "Isha";

console.log(child.name);    // Isha   (own)
console.log(child.city);    // Delhi  (parent se)
console.log(child.country); // India  (grandParent se)
console.log(child.salary);  // undefined (kahin nahi mila)
```

**`child.country` ka search:**

```text
child        → own: name            ✗ country
  ↓
parent       → own: city            ✗ country
  ↓
grandParent  → own: country         ✓ FOUND → "India"
```

### `Object.prototype` – chain ka top

Almost har normal object last mein `Object.prototype` se linked hota hai. Isliye `toString()` bina likhe kaam karta hai:

```js
const user = { name: "Isha" };
console.log(user.toString());                                   // [object Object]
console.log(Object.getPrototypeOf(user) === Object.prototype);  // true
console.log(Object.getPrototypeOf(Object.prototype));           // null
```

Arrays ka chain: `[] → Array.prototype → Object.prototype → null`. Isliye `[].map` aur `[].toString` dono milte hain.

> **Interview point:** Chain `null` par khatam hoti hai. Wahan tak property nahi mili toh result `undefined`.


## Silly doubts (koi sawaal chhota nahi hota)

::: details Prototype aur class same cheez hai?
Nahi. Class ek syntax hai. Andar se class bhi prototype hi use karti hai: methods ClassName.prototype par rehte hain.
:::

::: details Mujhe roz prototype likhna padega?
Nahi, roz class likhogi. Par bugs samajhne aur interviews ke liye ye jaanna zaroori hai ki andar kya ho raha hai.
:::

::: details hasOwnProperty aur Object.hasOwn mein kya fark hai?
Kaam same hai. Object.hasOwn naya aur safe hai, kyunki Object.create(null) wale objects par hasOwnProperty exist hi nahi karta.
:::

::: details Chain kitni lambi ho sakti hai?
Kitni bhi, par normally 2–4 levels. Har object ki chain last mein null par khatam hoti hai.
:::
