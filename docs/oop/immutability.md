# Immutability

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  C["const: only re-assigning the variable is blocked"] -- stronger --> P["Object.preventExtensions: blocks add"]
  P -- stronger --> S["Object.seal: blocks add + delete"]
  S -- stronger --> F["Object.freeze: blocks add + delete + modify (top level only)"]
  F -- stronger --> D["deepFreeze: blocks everything, nested objects too"]
```


## Mutability kya hai?

Whiteboard – kuch bhi likho, mitao, badlo. Programming mein jo value change ho sakti hai, wo **mutable** hai.

```js
const user = { name: "Isha", age: 24 };
user.name = "Riya";
console.log(user.name); // Riya – object mutate ho gaya
```

## Immutability kya hai?

Printed document – directly edit nahi kar sakte. Change chahiye toh **nayi copy** banao.

**Immutability = existing object ki state create hone ke baad modify nahi karte; badlaav ke liye naya object banate hain.**

```js
const user = { name: "Isha", age: 24 };
const updatedUser = { ...user, name: "Riya" };

console.log(user.name);        // Isha – original untouched
console.log(updatedUser.name); // Riya
```

> JavaScript objects by default **mutable** hote hain. Immutability coding practices aur built-in methods se laate hain.

## `const` vs Immutability – sabse important!

```js
const user = { name: "Isha" };
user.name = "Riya";       // ✅ allowed – koi error nahi
console.log(user.name);   // Riya

user = { name: "Riya" };  // ❌ TypeError: Assignment to constant variable
```

`const` object ko immutable **nahi** banata. Ye sirf variable ko **reassign** hone se rokta hai.

| Operation | `const` object |
|---|---|
| Property change | Allowed |
| Property add | Allowed |
| Property delete | Allowed |
| Variable reassign | Not allowed |
| Nested object mutate | Allowed |

> **Golden rule:** `const` protects the **binding**, not the object.

## `Object.freeze()`

Document par permanent lock: change nahi, add nahi, delete nahi.

```js
const user = { name: "Isha", age: 24 };
Object.freeze(user);

user.name = "Riya";     // ignored
user.city = "Delhi";    // ignored
delete user.age;        // ignored

console.log(user);                  // { name: 'Isha', age: 24 }
console.log(Object.isFrozen(user)); // true
```

**Strict mode mein error:**

```js
"use strict";
const user = Object.freeze({ name: "Isha" });
user.name = "Riya"; // TypeError: Cannot assign to read only property 'name'
```

Non-strict mode mein change **silently fail** hota hai (sabse khatarnak – bug pata hi nahi chalta). ES modules aur classes default strict hote hain.

## Freeze ki sabse badi limitation – shallow

```js
const user = {
  name: "Isha",
  address: { city: "Ghaziabad" }
};

Object.freeze(user);

user.name = "Riya";
user.address.city = "Delhi";

console.log(user.name);         // Isha  – frozen
console.log(user.address.city); // Delhi – nested object frozen nahi tha!
```

```text
user ──▶ ┌──────────────────────┐
         │ name: "Isha"   🔒     │
         │ address: ─────────────┼──▶ ┌────────────────┐
         └──────────────────────┘    │ city: "Delhi" 🔓 │
              (frozen)               └────────────────┘
                                       (NOT frozen)
```

> **Interview point:** `Object.freeze()` does not recursively freeze nested objects.

## Deep Freeze

```js
function deepFreeze(obj) {
  Object.freeze(obj);

  Object.values(obj).forEach(value => {
    if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
      deepFreeze(value);
    }
  });

  return obj;
}

const user = { name: "Isha", address: { city: "Ghaziabad" } };
deepFreeze(user);

user.name = "Riya";
user.address.city = "Delhi";

console.log(user.name);         // Isha
console.log(user.address.city); // Ghaziabad
```

**Line by line:**

1. `Object.freeze(obj)` – current object freeze.
2. `Object.values(obj)` – own enumerable string-keyed values.
3. `typeof value === "object"` – nested object/array hai?
4. `!Object.isFrozen(value)` – pehle se frozen ho toh skip (circular loop se bhi bachata hai, kyunki hum pehle freeze karke phir andar jaate hain).
5. `deepFreeze(value)` – recursion.

**Limitation:** `Object.values` symbol keys aur non-enumerable properties miss karta hai.

### Senior version – WeakSet + Reflect.ownKeys

```js
function deepFreezeAll(obj, seen = new WeakSet()) {
  if (obj === null || typeof obj !== "object" || seen.has(obj)) {
    return obj;
  }

  seen.add(obj);

  for (const key of Reflect.ownKeys(obj)) {
    const desc = Object.getOwnPropertyDescriptor(obj, key);
    if (desc && "value" in desc) {         // getters ko trigger mat karo
      deepFreezeAll(desc.value, seen);
    }
  }

  return Object.freeze(obj);
}

const a = { list: [1, 2], [Symbol("s")]: { x: 1 } };
a.self = a;                       // circular
deepFreezeAll(a);
console.log(Object.isFrozen(a.list)); // true
```

- **WeakSet** – visited objects track karta hai; circular reference par ruk jaata hai.
- **Reflect.ownKeys** – string, symbol aur non-enumerable keys sab.
- **Descriptor check** – getter ko accidentally chalaate nahi.

> **Production caveat:** `Map` / `Set` ka internal data freeze se lock nahi hota (`map.set()` chalta rahega). Typed arrays aur host objects ke liye extra care chahiye.

## `Object.seal()`

Bag ke andar existing items badal sakte ho, par naya item add ya purana remove nahi.

```js
const user = { name: "Isha", age: 24 };
Object.seal(user);

user.name = "Riya";     // ✅ modify allowed
user.city = "Delhi";    // ❌ add blocked
delete user.age;        // ❌ delete blocked

console.log(user);                  // { name: 'Riya', age: 24 }
console.log(Object.isSealed(user)); // true
```

## `Object.preventExtensions()`

Sirf naya item add nahi kar sakte. Modify aur delete chalega.

```js
const user = { name: "Isha", age: 24 };
Object.preventExtensions(user);

user.name = "Riya";   // ✅
user.city = "Delhi";  // ❌
delete user.age;      // ✅

console.log(user);                      // { name: 'Riya' }
console.log(Object.isExtensible(user)); // false
```

## Teeno ka comparison

| Operation | freeze | seal | preventExtensions |
|---|---|---|---|
| Add property | No | No | No |
| Modify property | No | Yes (if writable) | Yes (if writable) |
| Delete property | No | No | Yes (if configurable) |
| `isFrozen()` | true | usually false | usually false |
| `isSealed()` | true | true | usually false |
| `isExtensible()` | false | false | false |
| Nested objects | Not affected | Not affected | Not affected |

**Shortcut:**

- **Freeze** = no add, no modify, no delete
- **Seal** = no add, no delete; modify OK
- **Prevent Extensions** = sirf no add

Status check: `Object.isFrozen(obj)`, `Object.isSealed(obj)`, `Object.isExtensible(obj)`.

## Spread se immutable updates

```js
const user = { name: "Isha", age: 24, city: "Ghaziabad" };

// ❌ Mutation
// user.age = 25;

// ✅ New object
const updatedUser = { ...user, age: 25 };
console.log(user.age);        // 24
console.log(updatedUser.age); // 25
```

**Nested update – har changed level par nayi copy:**

```js
const user = {
  name: "Isha",
  address: { city: "Ghaziabad", country: "India" }
};

const updatedUser = {
  ...user,
  address: {
    ...user.address,
    city: "Delhi"
  }
};

console.log(user.address.city);        // Ghaziabad
console.log(updatedUser.address.city); // Delhi
```

### Arrays ke immutable operations

| Mutating (avoid in state) | Immutable alternative |
|---|---|
| `arr.push(x)` | `[...arr, x]` |
| `arr.unshift(x)` | `[x, ...arr]` |
| `arr.splice(i, 1)` | `arr.filter((_, idx) => idx !== i)` |
| `arr[i] = x` | `arr.map((v, idx) => idx === i ? x : v)` or `arr.with(i, x)` |
| `arr.sort()` | `[...arr].sort()` or `arr.toSorted()` |
| `arr.reverse()` | `arr.toReversed()` |

(`with`, `toSorted`, `toReversed`, `toSpliced` – ES2023, Node 20+.)

## React state management

```js
const [user, setUser] = useState({ name: "Isha", age: 24 });

// ❌ Mutation – same reference, React re-render miss kar sakta hai
user.age = 25;
setUser(user);

// ✅ New object – new reference, React change detect karta hai
setUser(prev => ({ ...prev, age: 25 }));
```

React `Object.is` se old aur new state compare karta hai. Same reference = "kuch nahi badla".

> **Senior note:** React state ke liye immutability ek **convention** hai – freeze karna compulsory nahi. Deeply nested state ke liye **Immer** library (Redux Toolkit mein built-in) mutation jaisa code likhne deti hai par andar se immutable update karti hai.

## `Object.freeze()` vs `const`

| `const` | `Object.freeze()` |
|---|---|
| Variable reassignment rokta hai | Object properties lock karta hai |
| Object properties change ho sakti hain | Own data properties change nahi hoti |
| Nested mutable | Nested phir bhi mutable (shallow) |

Dono saath: `const CONFIG = Object.freeze({ apiUrl: "/api" });` – na reassign, na top-level change.

## Arrays aur freeze

```js
const skills = Object.freeze(["JavaScript", "Node.js"]);
// skills.push("React"); // TypeError: Cannot add property 2, object is not extensible
console.log(skills);     // ['JavaScript', 'Node.js']

const nested = Object.freeze(["JavaScript", ["Node.js", "Express"]]);
nested[1].push("MongoDB");
console.log(nested[1]);  // ['Node.js', 'Express', 'MongoDB'] – inner array frozen nahi
```

> Note: `push` frozen array par non-strict mode mein bhi TypeError deta hai (method internally strict check karta hai).

## Immutability – fayde aur nuksan

**Advantages:**

1. **Predictability** – data unexpectedly change nahi hota.
2. **Debugging** – changes track karna easy (time-travel debugging).
3. **State management** – React/Redux change detection simple.
4. **Safer code** – shared objects ke accidental changes kam.
5. **Testing** – same input, same behaviour.
6. **Concurrency-friendly** – shared data race-free.

**Disadvantages:**

- Unnecessary copies memory use karti hain.
- Large nested updates expensive ho sakte hain.
- Galat shallow copy se hidden bugs.
- Deep freeze ka runtime cost.

> **Senior thinking:** Immutability blindly apply mat karo. Shared state aur predictable updates jahan important hain (UI state, config, domain events) – wahan use karo.

## Interview questions

1. **Immutability kya hai?** Existing object modify na karna; updated values ke saath naya object banana.
2. **`const` object ko immutable banata hai?** Nahi – sirf reassignment rokta hai.
3. **freeze vs seal?** Freeze: no add/modify/delete. Seal: no add/delete, modify allowed (writable props).
4. **freeze deep hai ya shallow?** Shallow.
5. **Deep freeze kaise?** Recursion se har nested object freeze; circular refs ke liye WeakSet.
6. **freeze vs preventExtensions?** preventExtensions sirf add rokta hai; modify/delete allowed. Freeze sab rokta hai.
7. **React mein immutability kyun?** New reference se React change detect karta hai; updates predictable rehte hain.
8. **Frozen Map modify ho sakta hai?** Haan – `map.set()` kaam karta hai kyunki data internal slots mein hai, properties mein nahi.

```js
const map = Object.freeze(new Map());
map.set("name", "Isha");
console.log(map.get("name")); // Isha
```

9. **Immutability hamesha fast hai?** Nahi. Copies banane mein memory aur time lagta hai. Ye design choice hai, performance trick nahi.
10. **Structural sharing kya hai?** Naya object banate waqt unchanged nested objects ko reuse karna.

```js
const oldUser = {
  name: "Isha",
  address: { city: "Ghaziabad" },
  preferences: { theme: "dark" }
};

const newUser = {
  ...oldUser,
  address: { ...oldUser.address, city: "Delhi" }
};

console.log(newUser.preferences === oldUser.preferences); // true – shared
console.log(newUser.address === oldUser.address);         // false – copied
```

## Practice Quiz

1. `const` kya protect karta hai?
   A. Poora object   B. Variable binding   C. Saare nested properties
2. `Object.freeze(user); user.address.city = "Delhi";` – city badlegi?
   A. Haan   B. Nahi
3. Sealed object mein existing property modify ho sakti hai?
   A. Haan (agar writable)   B. Nahi
4. `preventExtensions` ke baad property delete ho sakti hai?
   A. Haan   B. Nahi
5. Frozen array par `push()`?
   A. Chalega   B. TypeError
6. React mein `user.age = 25; setUser(user)` – problem kya hai?
   A. Koi problem nahi   B. Same reference, re-render miss ho sakta hai   C. Syntax error

::: details Answers (click to open)
**Answers:** 1-B · 2-A (freeze shallow hai) · 3-A · 4-A · 5-B · 6-B
:::

### Final cheat sheet

| Method | Meaning |
|---|---|
| `const` | Reassignment rokta hai |
| `Object.freeze()` | No add, modify, delete (shallow) |
| `Object.seal()` | No add, delete |
| `Object.preventExtensions()` | No new properties |
| `Object.isFrozen()` | Frozen hai? |
| `Object.isSealed()` | Sealed hai? |
| `Object.isExtensible()` | Naye props add ho sakte hain? |

**Yaad rakho:** Freeze shallow hai · Seal modify allow karta hai · preventExtensions sirf add rokta hai · Cloning aur immutability alag concepts hain · Structural sharing unnecessary copies bachata hai.


## Silly doubts (koi sawaal chhota nahi hota)

::: details const se object freeze kyun nahi hota?
const variable ko lock karta hai, object ko nahi. Variable hamesha usi object ko point karega, par object ke andar badlaav ho sakta hai.
:::

::: details React mein freeze use karun state ke liye?
Zaroorat nahi. Bas naya object banao (setUser(prev => ({...prev, age: 25}))). Bade nested state ke liye Immer.
:::

::: details Freeze ke baad change silently fail kyun hota hai?
Non-strict mode ka purana behaviour. Strict mode (modules, classes) mein TypeError aata hai.
:::
