# Object cloning

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A{"Sirf kuch fields badalni hain?"} -- yes --> B["Spread the changed path"]
  A -- no --> C{"Methods, getters ya prototype rakhne hain?"}
  C -- yes --> D["Object.create + getOwnPropertyDescriptors / custom deepClone"]
  C -- no --> E{"Sirf plain data? (object, array, Date, Map, Set)"}
  E -- yes --> F["structuredClone"]
  E -- no --> G["custom deepClone / lodash cloneDeep"]
```


## Object Cloning kya hai?

Tumhare paas ek student ka form hai. Same information wala ek aur form banana hai, jo **independently** exist kare.

```js
const student1 = { name: "Isha", age: 24, course: "B.Tech" };
```

**Definition:** Object cloning is creating a new object from the properties and values of an existing object.

> **Important:** Cloning ka matlab automatically deep copy nahi hota. Cloning shallow bhi ho sakti hai aur deep bhi.

## Teen operations – difference

**A. Reference assignment** – naya object nahi bana:

```js
const user1 = { name: "Isha" };
const user2 = user1;
user2.name = "Riya";
console.log(user1.name); // Riya
```

**B. Shallow cloning** – naya outer object:

```js
const user1 = { name: "Isha" };
const user2 = { ...user1 };
user2.name = "Riya";
console.log(user1.name); // Isha
console.log(user2.name); // Riya
```

**C. Deep cloning** – nested bhi independent:

```js
const user1 = { name: "Isha", address: { city: "Ghaziabad" } };
const user2 = structuredClone(user1);
user2.address.city = "Delhi";
console.log(user1.address.city); // Ghaziabad
console.log(user2.address.city); // Delhi
```

## Method 1 – Spread operator

Sabse common tareeka.

```js
const original = { name: "Isha", age: 24 };
const cloned = { ...original };

cloned.age = 25;
console.log(original.age); // 24
console.log(cloned.age);   // 25
```

Spread `...` original ki **enumerable own properties** (string + symbol keys) naye object mein copy karta hai.

**Limitation – shallow:**

```js
const original = { name: "Isha", address: { city: "Ghaziabad" } };
const cloned = { ...original };
cloned.address.city = "Delhi";
console.log(original.address.city); // Delhi – nested reference shared
```

> **Interview point:** Spread performs shallow copying, not deep copying.

## Method 2 – `Object.assign()`

```js
Object.assign(target, ...sources);
```

- `target` – jisme properties copy hongi
- `source` – jahan se copy hongi

```js
const original = { name: "Isha", age: 24 };
const cloned = Object.assign({}, original); // {} empty target
console.log(cloned); // { name: 'Isha', age: 24 }
```

**Important: `Object.assign` target ko mutate karta hai:**

```js
const target = { name: "Aman" };
const source = { age: 24 };

const result = Object.assign(target, source);
console.log(target);           // { name: 'Aman', age: 24 } – target badal gaya
console.log(result === target); // true
```

**Ek aur fark:** `Object.assign` target par **setters call** karta hai; spread naya object banata hai isliye setters trigger nahi hote.

| Spread | `Object.assign` |
|---|---|
| `{ ...obj }` | `Object.assign({}, obj)` |
| Hamesha naya object | Target object return karta hai |
| Shallow copy | Shallow copy |
| Kuch mutate nahi karta | Target ko mutate karta hai |
| Target setters trigger nahi | Target setters trigger hote hain |

Dono **enumerable own** properties copy karte hain. Dono prototype aur property descriptors preserve **nahi** karte.

## Method 3 – `structuredClone()`

Modern built-in deep clone.

```js
const original = {
  name: "Isha",
  address: { city: "Ghaziabad", pincode: 201204 },
  skills: ["JavaScript", "Node.js"],
  joined: new Date("2024-01-15"),
  tags: new Set(["dev"])
};

const cloned = structuredClone(original);
cloned.address.city = "Delhi";
cloned.skills.push("React");

console.log(original.address.city);   // Ghaziabad
console.log(original.skills);         // ['JavaScript', 'Node.js']
console.log(cloned.skills);           // ['JavaScript', 'Node.js', 'React']
console.log(cloned.joined instanceof Date); // true – Date preserved
console.log(cloned.tags.has("dev"));        // true – Set preserved
```

**Supports:** Objects, Arrays, Date, Map, Set, RegExp, ArrayBuffer, typed arrays, Error objects, circular references.

**Does NOT support / preserve:**

- Functions → `DataCloneError`
- DOM nodes → error
- Property descriptors, getters/setters
- Class prototypes and methods → plain object milta hai
- Symbol keys → ignored

```js
const withFn = { name: "Isha", greet() { console.log("Hello"); } };
// structuredClone(withFn); // DataCloneError: greet could not be cloned

class User { constructor(n) { this.name = n; } hi() { return "hi"; } }
const c = structuredClone(new User("Isha"));
console.log(c instanceof User); // false
console.log(c.hi);              // undefined
```

> **Interview point:** `structuredClone()` is a good built-in deep clone for **data**, not a universal clone for every JS object.

## Method 4 – JSON cloning

```js
const cloned = JSON.parse(JSON.stringify(original));
```

1. `JSON.stringify()` – object → JSON string
2. `JSON.parse()` – string → naya object

**Problem:**

```js
const original = {
  name: "Isha",
  age: undefined,
  greet() { console.log("Hello"); },
  joined: new Date("2024-01-15")
};

const cloned = JSON.parse(JSON.stringify(original));
console.log(cloned);
// { name: 'Isha', joined: '2024-01-15T00:00:00.000Z' }
// age aur greet gayab, joined ab string hai
```

| Value | Result |
|---|---|
| String, Boolean | Preserved |
| Number | Preserved (NaN, Infinity → `null`) |
| `undefined` in object | Omitted |
| Function | Omitted |
| Symbol key / value | Omitted |
| Date | ISO string |
| Map / Set | `{}` |
| Circular reference | TypeError |
| BigInt | TypeError |

> **Senior tip:** JSON cloning sirf tab use karo jab data pakka JSON-compatible ho (jaise API response). Universal deep copy mat samjho.

## Method 5 – Custom cloning function

### Basic version (interview level 1)

```js
function cloneObject(obj) {
  if (obj === null || typeof obj !== "object") {
    return obj;                                  // primitive → as is
  }

  const cloned = Array.isArray(obj) ? [] : {};   // array ya object?

  for (const key in obj) {
    if (Object.hasOwn(obj, key)) {               // sirf own properties
      cloned[key] = cloneObject(obj[key]);       // recursion
    }
  }

  return cloned;
}

const original = {
  name: "Isha",
  address: { city: "Ghaziabad" },
  skills: ["JS", "Node"]
};

const cloned = cloneObject(original);
cloned.address.city = "Delhi";
cloned.skills.push("React");

console.log(original.address.city); // Ghaziabad
console.log(original.skills);       // ['JS', 'Node']
```

**Step by step:**

1. Primitive ya `null` hai → seedha return.
2. Array hai → `[]`, warna `{}`.
3. `for...in` se enumerable keys par loop.
4. `Object.hasOwn` – inherited properties skip.
5. Har value par same function dobara (recursion) – nested objects bhi copy.

**Ye handle NAHI karta:** circular references (infinite recursion!), Date/Map/Set, Symbol keys, prototypes, descriptors.

### Senior version – circular refs + Date + Map + Set + prototype

```js
function deepClone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== "object") return value;

  if (seen.has(value)) return seen.get(value);          // circular reference

  if (value instanceof Date)   return new Date(value);
  if (value instanceof RegExp) return new RegExp(value.source, value.flags);

  if (value instanceof Map) {
    const result = new Map();
    seen.set(value, result);
    value.forEach((v, k) => result.set(deepClone(k, seen), deepClone(v, seen)));
    return result;
  }

  if (value instanceof Set) {
    const result = new Set();
    seen.set(value, result);
    value.forEach(v => result.add(deepClone(v, seen)));
    return result;
  }

  const result = Array.isArray(value)
    ? []
    : Object.create(Object.getPrototypeOf(value));      // prototype preserve
  seen.set(value, result);

  for (const key of Reflect.ownKeys(value)) {           // string + symbol keys
    result[key] = deepClone(value[key], seen);
  }
  return result;
}

// Test
const sym = Symbol("id");
const a = { name: "Isha", when: new Date(), tags: new Set([1]), [sym]: 7 };
a.self = a;

const b = deepClone(a);
console.log(b.self === b);          // true – circular handled
console.log(b.when instanceof Date);// true
console.log(b[sym]);                // 7
console.log(b === a, b.tags === a.tags); // false false
```

**`WeakMap` kyun?** Already-cloned objects yaad rakhta hai. Same object dobara mile toh uski clone return karo – infinite loop nahi hota. "Weak" hai isliye memory leak nahi karta.

> **Production:** Khud likhne ke bajaye `structuredClone` (data ke liye) ya lodash `cloneDeep` use karo. Ye function interview aur understanding ke liye hai.

## Prototype aur cloning

Quick revision (Part 2): objects prototype se inherit karte hain.

```js
const animal = {
  eat() { console.log("Eating"); }
};

const dog = Object.create(animal);
dog.bark = function () { console.log("Barking"); };

dog.eat();  // Eating
dog.bark(); // Barking
```

**Spread se clone karo:**

```js
const cloned = { ...dog };
console.log(typeof cloned.bark);                          // function – own property thi
console.log(cloned.eat);                                  // undefined – inherited thi
console.log(Object.getPrototypeOf(cloned) === animal);    // false
```

Spread sirf **own** enumerable properties copy karta hai; `eat` inherited thi, aur clone ka prototype `Object.prototype` hai.

**Prototype preserve karna:**

```js
const cloned2 = Object.assign(
  Object.create(Object.getPrototypeOf(dog)),   // same prototype wala naya object
  dog                                          // own properties copy
);

cloned2.eat();  // Eating
cloned2.bark(); // Barking
```

Prototype + own properties preserved – lekin nested objects abhi bhi **shallow**.

## Property Descriptors

JavaScript mein property sirf value nahi hoti – uske saath settings bhi hoti hain:

| Attribute | Meaning |
|---|---|
| `value` | Property ki value |
| `writable` | Value change ho sakti hai? |
| `enumerable` | Loop / `Object.keys` mein dikhegi? |
| `configurable` | Delete ho sakti hai / descriptor change ho sakta hai? |

```js
const user = {};
Object.defineProperty(user, "name", {
  value: "Isha",
  writable: false,
  enumerable: true,
  configurable: false
});

console.log(Object.getOwnPropertyDescriptor(user, "name"));
// { value: 'Isha', writable: false, enumerable: true, configurable: false }
```

**Spread clone mein descriptors kho jaate hain:**

```js
const cloned = { ...user };
console.log(Object.getOwnPropertyDescriptor(cloned, "name"));
// { value: 'Isha', writable: true, enumerable: true, configurable: true }
```

**Descriptors preserve karna:**

```js
const exact = Object.create(
  Object.getPrototypeOf(user),
  Object.getOwnPropertyDescriptors(user)
);
console.log(Object.getOwnPropertyDescriptor(exact, "name").writable); // false
```

Isse prototype + saare own descriptors (non-enumerable aur symbol keys bhi) preserve hote hain. Nested objects abhi bhi shallow.

> **Senior point:** Cloning mein sirf values nahi, object ka **structure aur behaviour** bhi matter kar sakta hai.

## Getters aur Setters with cloning

```js
const user = {
  firstName: "Isha",
  lastName: "Aggarwal",
  get fullName() {
    return `${this.firstName} ${this.lastName}`;
  },
  set fullName(value) {
    [this.firstName, this.lastName] = value.split(" ");
  }
};

console.log(user.fullName);   // Isha Aggarwal
user.fullName = "Riya Sharma";
console.log(user.firstName);  // Riya
```

**Spread getter ko chala ke value copy karta hai:**

```js
const original = {
  firstName: "Isha",
  get name() {
    console.log("Getter called");
    return this.firstName;
  }
};

const cloned = { ...original };   // "Getter called" print hoga
cloned.firstName = "Riya";
console.log(cloned.name);         // Isha – ab normal data property hai, getter nahi
```

**Getter preserve karna:**

```js
const cloned2 = Object.create(
  Object.getPrototypeOf(original),
  Object.getOwnPropertyDescriptors(original)
);
cloned2.firstName = "Riya";
console.log(cloned2.name);        // Getter called → Riya (live getter)
```

## Symbol properties

```js
const id = Symbol("id");
const user = { name: "Isha", [id]: 101 };

console.log({ ...user }[id]);                      // 101 – spread copies symbols
console.log(Object.assign({}, user)[id]);          // 101
console.log(JSON.parse(JSON.stringify(user))[id]); // undefined – JSON drops them
console.log(structuredClone(user)[id]);            // undefined – ignored

console.log(Object.keys(user));     // ['name']
console.log(Reflect.ownKeys(user)); // ['name', Symbol(id)]
```

> **Interview:** `Object.keys()` symbol keys nahi deta. `Reflect.ownKeys()` saari own keys deta hai – string, symbol aur non-enumerable.

## Senior comparison table

| Feature | Spread | `Object.assign` | `structuredClone` | JSON | `Object.create` + descriptors |
|---|---|---|---|---|---|
| New object | Yes | Yes (agar target `{}`) | Yes | Yes | Yes |
| Deep nested copy | No | No | Yes | Yes (JSON data) | No |
| Circular refs | Shallow only | Shallow only | Yes | Error | Shallow only |
| Symbol keys | Yes | Yes | No | No | Yes |
| Prototype preserved | No | No | No | No | Yes |
| Descriptors / getters | No | No | No | No | Yes |
| Functions | Reference copied | Reference copied | Error | Dropped | Reference copied |
| Date / Map / Set | Reference shared | Reference shared | Cloned | Broken | Reference shared |

## Real-world Node.js example

```js
const user = {
  id: 101,
  name: "Isha",
  profile: { city: "Ghaziabad", skills: ["Node.js", "MongoDB"] }
};
```

**Wrong:**

```js
const updatedUser = { ...user };
updatedUser.profile.city = "Delhi";
console.log(user.profile.city); // Delhi – original bhi badla
```

**Better – nested spread:**

```js
const updatedUser = {
  ...user,
  profile: {
    ...user.profile,
    city: "Delhi"
  }
};

console.log(user.profile.city);        // Ghaziabad
console.log(updatedUser.profile.city); // Delhi
console.log(updatedUser.profile.skills === user.profile.skills); // true – shared (unchanged)
```

React state, Redux reducers aur Node business logic mein yahi pattern use hota hai.

## Common mistakes

| Mistake | Correct understanding |
|---|---|
| Spread deep copy banata hai | Shallow copy hai |
| `Object.assign` prototype preserve karta hai | Nahi karta |
| `structuredClone` sab clone karta hai | Sirf structured-cloneable data |
| JSON clone universal hai | Bahut limitations hain |
| Same properties = same object | Objects reference se compare hote hain |
| Spread getter ko getter copy karta hai | Getter chala ke value copy karta hai |
| Spread saari properties copy karta hai | Sirf enumerable own properties |

## Interview questions

1. **Object cloning kya hai?** Existing object ke properties/values se naya object banana.
2. **Spread deep copy hai?** Nahi, shallow.
3. **`Object.assign` vs spread?** Dono shallow, enumerable own props. `Object.assign` target mutate karta hai aur setters call karta hai; spread naya object banata hai.
4. **`Object.assign` inherited props copy karta hai?** Nahi.
5. **Prototype preserve kaise karein?** `Object.assign(Object.create(Object.getPrototypeOf(o)), o)` – phir bhi shallow.
6. **`structuredClone` vs JSON?** structuredClone Date, Map, Set, circular refs support karta hai; JSON functions/undefined/symbols kho deta hai aur Date ko string bana deta hai.
7. **Descriptors preserve kaise?** `Object.create(Object.getPrototypeOf(o), Object.getOwnPropertyDescriptors(o))`.
8. **Function wala object `structuredClone` ho sakta hai?** Nahi – `DataCloneError`.
9. **Cloning vs immutability?** Cloning naya object banata hai. Immutability matlab object ki state change na hona. Related, par alag.
10. **Deep cloning expensive kyun?** Poora nested structure traverse karna, naye objects allocate karna, zyada memory.

## Practice Quiz

1. Kaunsa operation naya outer object banata hai par nested references share karta hai?
   A. Reference assignment   B. Shallow cloning   C. Deep cloning
2. `Object.assign(target, src)` ke baad `target` ka kya hota hai?
   A. Same rehta hai   B. Mutate ho jaata hai   C. Delete ho jaata hai
3. `structuredClone({ fn() {} })` ka result?
   A. Function copy   B. Function drop   C. DataCloneError
4. `JSON.parse(JSON.stringify({ d: new Date() })).d` ka type?
   A. Date   B. string   C. number
5. `{ ...objWithGetter }` mein getter ka kya hota hai?
   A. Getter copy hota hai   B. Getter chalta hai, value copy hoti hai   C. Skip ho jaata hai
6. Circular reference wala custom clone banane ke liye kya use karte hain?
   A. Array   B. WeakMap   C. JSON

::: details Answers (click to open)
**Answers:** 1-B · 2-B · 3-C · 4-B · 5-B · 6-B
:::

### Cheat sheet

| Requirement | Method |
|---|---|
| Simple shallow clone | `{ ...obj }` |
| Shallow clone into existing object | `Object.assign(target, obj)` |
| Deep clone of data | `structuredClone(obj)` |
| JSON-only data | `JSON.parse(JSON.stringify(obj))` |
| Preserve prototype | `Object.create(Object.getPrototypeOf(obj))` |
| Preserve descriptors / getters | `Object.getOwnPropertyDescriptors(obj)` |

> **Golden rule:** Pehle samjho tum kis type ka data clone kar rahi ho, phir method chuno.


## Silly doubts (koi sawaal chhota nahi hota)

::: details Spread aur Object.assign mein kaunsa use karun?
Naya object chahiye → spread. Existing object mein merge karna hai → Object.assign.
:::

::: details JSON clone kab theek hai?
Jab data pakka JSON jaisa ho (API response) aur Date/function/undefined na hon.
:::

::: details WeakMap kyun, normal Map kyun nahi?
WeakMap objects ko garbage collect hone deta hai. Clone ke baad memory free ho jaati hai.
:::
