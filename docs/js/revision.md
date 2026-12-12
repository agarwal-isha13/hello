# JS revision & output practice

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Prototype"] --> B["Prototype chain"]
  B --> C["Classes (sugar)"]
  C --> D["this"]
  D --> E["call / apply / bind"]
  E --> F["Arrow vs normal"]
```


## Senior Interview Cheat Sheet

| Question | Answer |
|---|---|
| Prototype kya hai? | Object jo inheritance aur property lookup ke liye use hota hai |
| Prototype chain? | Linked objects ki sequence jahan property dhoondhi jaati hai, `null` tak |
| `__proto__`? | Object ke prototype ka legacy accessor |
| `prototype`? | Constructor/class ki property; instances ka prototype |
| Prototypal inheritance? | Objects prototype links se delegate karte hain |
| `this`? | Normal function mein call-site se decide |
| Arrow `this`? | Lexical – surrounding scope se |
| call vs apply? | Comma args vs array args |
| bind? | Bound `this` ke saath naya function |
| `instanceof`? | Prototype chain mein `C.prototype` check |
| Prototype pollution? | Shared prototype ka unsafe modification |

### Tricky questions – with answers

1. **`[]` ke paas `map()` kyun hai?** Kyunki `[]` ka prototype `Array.prototype` hai, jahan `map` defined hai.
2. **`{}` ke paas `toString()` kyun hai?** `{}` → `Object.prototype` → wahan `toString` hai.
3. **ES6 class methods kahan stored hain?** `ClassName.prototype` par (static methods class function par).
4. **Arrow function constructor ban sakta hai?** Nahi. Na `prototype` property hai, na `[[Construct]]` – `new` lagao toh TypeError.
5. **`bind()` se arrow ka `this` change hoga?** Nahi.
6. **`Object.prototype` modify karne se kya hota hai?** Almost har object par wo property aa jaati hai – bugs, `for...in` loops mein extra keys, aur security risk.
7. **`Object.create(null)` vs `{}`?** Pehla bina prototype (no `toString`, no `hasOwnProperty`); doosra `Object.prototype` se linked.
8. **Property chain mein kahin na mile toh?** `undefined` return hota hai (error nahi). Method call karoge toh TypeError.
9. **Class methods non-enumerable kyun hain?** Taaki `for...in` loop instance ke data par focus kare, methods par nahi.
10. **`Object.getPrototypeOf(obj)` vs `Object.prototype`?** Pehla kisi object ka prototype **return** karta hai; doosra ek specific object hai (chain ka root).

## Predict the Output – Practice

**Q1.**

```js
const parent = { city: "Delhi" };
const child = Object.create(parent);
child.name = "Isha";
console.log(child.city);
```

A. undefined  B. Delhi  C. Isha  D. ReferenceError

**Q2.**

```js
const obj = {
  name: "Isha",
  regular() { return this.name; },
  arrow: () => typeof this
};
console.log(obj.regular(), obj.arrow());
```

**Q3.**

```js
function greet() { return this.name; }
const a = { name: "A" };
const b = { name: "B" };
const bound = greet.bind(a);
console.log(bound.call(b));
```

**Q4.**

```js
class A { hi() { return "A"; } }
class B extends A { hi() { return super.hi() + "B"; } }
console.log(new B().hi(), Object.hasOwn(new B(), "hi"));
```

**Q5.**

```js
function F() {}
const x = new F();
F.prototype = {};
console.log(x instanceof F);
```

::: details Answers (click to open)
**Answers:**
1 → **B, Delhi** (prototype chain se).
2 → **ES module mein: "Isha" "undefined"** (arrow ka `this` module scope se aata hai, jo `undefined` hai). CommonJS / browser script mein "object" aayega. Dono cases mein arrow ka `this` obj **nahi** hota.
3 → **"A"** – bound function ka `this` dobara change nahi hota.
4 → **"AB" false** – `hi` prototype par hai, instance par nahi.
5 → **false** – `x` ka prototype purana object hai, `F.prototype` ab naya object hai.
:::




## Silly doubts (koi sawaal chhota nahi hota)

::: details Kitna yaad rakhna zaroori hai interview ke liye?
Teen cheezein pakki: property lookup chain, this ke 5 rules, aur call/apply/bind ka fark. Baaki inhi se nikalta hai.
:::
