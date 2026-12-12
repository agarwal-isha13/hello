# Shallow vs deep copy

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Copy chahiye"] --> B{"Nested objects hain?"}
  B -- no --> C["{ ...obj } kaafi"]
  B -- yes --> D{"Sirf ek nested field badalni hai?"}
  D -- yes --> E["Nested spread on that path"]
  D -- no --> F["structuredClone(obj)"]
```


## Real-life example

Tumhare paas ek notebook hai, uski photocopy karwani hai:

- **Situation A:** Sirf cover naya banaya, andar ke pages same shared hain → **Shallow copy**
- **Situation B:** Har page ki alag photocopy → **Deep copy**

## JavaScript mein data kaise store hota hai?

**Primitive values:** String, Number, Boolean, Undefined, Null, BigInt, Symbol. Assign karne par **value copy** hoti hai.

```js
let a = 10;
let b = a;
b = 20;
console.log(a); // 10
console.log(b); // 20
```

`b = a` ne value copy ki. Dono independent hain.

## Non-primitive values (objects, arrays, functions)

```js
let user1 = { name: "Isha", age: 24 };
let user2 = user1;

user2.name = "Riya";

console.log(user1.name); // Riya
console.log(user2.name); // Riya
```

`user2 = user1` ne **naya object nahi banaya**. Dono variables same object ka **reference (address)** hold karte hain:

```text
user1 ──┐
        ├──▶ { name: "Riya", age: 24 }
user2 ──┘
```

Isse **reference sharing** kehte hain. `let user2 = user1` copying nahi hai – ye **reference assignment** hai.

## Shallow Copy

**Naya outer object banta hai, lekin nested objects ke references copy hote hain.**

```js
const user1 = {
  name: "Isha",
  address: { city: "Ghaziabad" }
};

const user2 = { ...user1 };       // shallow copy

user2.name = "Riya";
user2.address.city = "Delhi";

console.log(user1.name);          // Isha
console.log(user1.address.city);  // Delhi   ← original bhi badal gaya!
console.log(user2.name);          // Riya
console.log(user2.address.city);  // Delhi
```

**Step by step:**

1. `{ ...user1 }` – naya outer object bana.
2. `user2.name = "Riya"` – `name` primitive tha, alag copy thi. user1 safe.
3. `user2.address.city = "Delhi"` – `address` object tha; shallow copy mein sirf **reference** copy hua. Dono same address object dekh rahe hain.

```text
user1 ──▶ { name: "Isha", address ─┐ }
                                   ├──▶ { city: "Delhi" }
user2 ──▶ { name: "Riya", address ─┘ }
```

> **Golden rule:** Shallow copy mein first-level properties copy hoti hain; nested objects ke references shared rehte hain.

## Shallow copy banane ke methods

```js
const original = { name: "Isha", age: 24 };

// 1. Spread operator
const copy1 = { ...original };

// 2. Object.assign
const copy2 = Object.assign({}, original);

copy1.name = "Riya";
copy2.name = "Aman";
console.log(original.name); // Isha – first level safe

// 3. Arrays
const arr = [10, 20, 30];
const arrCopy1 = [...arr];
const arrCopy2 = arr.slice();
const arrCopy3 = Array.from(arr);
arrCopy1.push(40);
console.log(arr);      // [10, 20, 30]
console.log(arrCopy1); // [10, 20, 30, 40]
```

> Ye sab **shallow** hain. Nested object/array ho toh reference shared rahega.

## Deep Copy

**Original ke andar jitne nested objects aur arrays hain, sabki independent copies.**

```js
const user1 = {
  name: "Isha",
  address: { city: "Ghaziabad" }
};

const user2 = structuredClone(user1);   // deep copy

user2.name = "Riya";
user2.address.city = "Delhi";

console.log(user1.name);          // Isha
console.log(user1.address.city);  // Ghaziabad   ← original safe!
console.log(user2.address.city);  // Delhi
```

### `structuredClone()`

Built-in method (Node 17+, modern browsers) jo supported data ki deep copy banata hai: objects, arrays, Date, Map, Set, RegExp, ArrayBuffer, typed arrays, aur **circular references** bhi.

**Limitations:**

- Functions clone nahi hote (`DataCloneError`).
- DOM nodes clone nahi hote.
- Class instances ka prototype/methods preserve nahi hota – plain object ban jaata hai.
- Getters/setters aur property descriptors preserve nahi hote.

## JSON method se deep copy (old technique)

```js
const copy = JSON.parse(JSON.stringify(original));
```

1. `JSON.stringify` – object ko string banata hai.
2. `JSON.parse` – string se naya object banata hai.

| Data type | JSON copy behaviour |
|---|---|
| String, Number, Boolean | Preserved (NaN/Infinity → null) |
| `undefined` property | Omitted |
| Functions | Omitted |
| Symbol keys | Omitted |
| Date | String ban jaati hai |
| Map / Set | `{}` ban jaate hain |
| Circular reference | Error |
| BigInt | Error |

Isliye modern code mein supported data ke liye `structuredClone()` better hai.

## Shallow vs Deep – comparison

| Feature | Shallow copy | Deep copy |
|---|---|---|
| New outer object | Yes | Yes |
| Nested objects | References shared | Independent copies |
| Nested change original ko affect kare? | Haan | Nahi |
| Speed | Usually fast | Slower (poora structure traverse) |
| Memory | Kam | Zyada |
| Methods | Spread, `Object.assign`, `slice` | `structuredClone`, JSON (limited), custom |

### Interview trick question

```js
const a = { x: 10, nested: { y: 20 } };
const b = { ...a };

b.x = 100;
b.nested.y = 200;

console.log(a.x);        // 10
console.log(a.nested.y); // 200
```

`x` primitive tha → independent copy. `nested` object tha → reference shared.

## Real-world Node.js example

```js
const user = {
  id: 101,
  name: "Isha",
  permissions: { admin: false, read: true }
};
```

**Galat approach:**

```js
const updatedUser = { ...user };
updatedUser.permissions.admin = true;
console.log(user.permissions.admin); // true  ← original user bhi admin ban gaya! (security bug)
```

**Sahi approach – nested spread:**

```js
const updatedUser = {
  ...user,
  permissions: {
    ...user.permissions,
    admin: true
  }
};

console.log(user.permissions.admin);        // false
console.log(updatedUser.permissions.admin); // true
```

Sirf jo branch badli, uski copy banayi. Isse **structural copying / structural sharing** kehte hain. Senior developers poore object ko deep clone karne ke bajaye yahi karte hain – React state updates mein bhi.

## Reference equality

`===` objects ka **content** compare nahi karta – ye check karta hai ki dono same object ko point karte hain ya nahi.

```js
const a = { name: "Isha" };
const b = a;
const c = { name: "Isha" };

console.log(a === b); // true  – same reference
console.log(a === c); // false – same data, alag objects
```

Ye React mein important hai: `React.memo`, `useEffect` dependencies aur state change detection sab reference equality use karte hain.

| Term | Meaning |
|---|---|
| Value copy | Primitive ki independent value |
| Reference assignment | Same object, do naam |
| Shallow copy | Naya outer object, nested shared |
| Deep copy | Har level par independent copy |
| Reference equality | Dono same object point karte hain? |

## Senior-level tricky cases

**Case A – Array of objects:**

```js
const users = [{ name: "Aman" }, { name: "Riya" }];
const copiedUsers = [...users];
copiedUsers[0].name = "Isha";
console.log(users[0].name); // Isha – andar ke objects shared hain
```

Sahi tareeka: `users.map(u => u.name === "Aman" ? { ...u, name: "Isha" } : u)`.

**Case B – Nested array:**

```js
const original = [[1, 2], [3, 4]];
const copy = [...original];
copy[0][0] = 100;
console.log(original[0][0]); // 100
```

**Case C – Circular reference:**

```js
const user = { name: "Isha" };
user.self = user;

const copy = structuredClone(user);
console.log(copy.self === copy); // true – structuredClone handles it
console.log(copy === user);      // false

// JSON.stringify(user);         // TypeError: circular structure
```

## Common mistakes

1. "`const` se object immutable ho gaya" – **galat**. Properties change ho sakti hain.
2. "Spread deep copy banata hai" – **galat**. Shallow hai.
3. "`Object.assign` deep copy hai" – **galat**. Shallow hai.
4. "Same data hai toh `===` true hoga" – **galat**. Reference compare hota hai.
5. "Deep copy hamesha better hai" – **galat**. Bina zaroorat deep clone memory aur time waste karta hai.

## Interview questions

- **Q1: Reference assignment vs shallow copy?** Reference assignment shares the same object. Shallow copy creates a new outer object but shares nested references.
- **Q2: Why doesn't spread deep clone?** It copies only top-level properties; nested objects are copied by reference.
- **Q3: `structuredClone()` vs JSON method?** structuredClone supports Date, Map, Set, circular references and more. JSON loses functions, undefined, symbols and converts Dates to strings.
- **Q4: Safely update a nested object?** Nested spread for the changed path, or a library like Immer.
- **Q5: Time complexity of copying?** Shallow ≈ O(number of top-level keys). Deep ≈ O(total size of the nested structure).
- **Q6: Does `structuredClone` preserve class prototypes?** No. Class instances come back as plain objects without methods.

## Practice Quiz

1. `const b = a` (a is an object). Kya hota hai?
   A. Naya object   B. Dono same object refer karte hain   C. Deep copy   D. Error
2. `const b = { ...a }; b.list.push(1);` – kya `a.list` badlegi?
   A. Haan   B. Nahi
3. Kaunsa circular references handle karta hai?
   A. `JSON.parse(JSON.stringify(x))`   B. `structuredClone(x)`   C. Spread   D. `Object.assign`
4. `{ name: "A" } === { name: "A" }` ?
   A. true   B. false
5. Department ke employees doosre department mein move ho sakte hain. Relationship?
   A. Association   B. Aggregation   C. Composition   D. Inheritance
6. Doctor patient ka ilaaj karta hai; dono independent hain. Relationship?
   A. Association   B. Aggregation   C. Composition
7. Car ke andar `this.engine = new Engine()` – kaunsa concept?
   A. Inheritance   B. Composition   C. Polymorphism   D. Encapsulation

::: details Answers (click to open)
**Answers:** 1-B · 2-A (list ka reference shared hai) · 3-B · 4-B · 5-B · 6-A · 7-B
:::




## Silly doubts (koi sawaal chhota nahi hota)

::: details let b = a ko copy kyun nahi kehte?
Kyunki naya object bana hi nahi. Dono same object ka address hold karte hain.
:::

::: details Primitive ki copy hamesha deep hoti hai?
Primitive ke andar kuch nested hota hi nahi, isliye shallow/deep ka sawaal hi nahi. Value copy hoti hai.
:::

::: details structuredClone purane Node mein nahi hai toh?
Node 17+ chahiye. Purane versions mein lodash cloneDeep use karo.
:::

::: details Har baar deep copy kar loon taaki safe rahun?
Nahi. Slow aur memory waste. Sirf jo badalna hai uski copy banao (structural sharing).
:::
