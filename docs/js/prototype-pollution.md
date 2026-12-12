# Prototype pollution (security)

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["User input JSON"] --> B["Unsafe deep merge"]
  B --> C{"Key is __proto__?"}
  C -- "not blocked" --> D["Writes into Object.prototype"]
  D --> E["Every object gets isAdmin = true"]
  C -- "blocked / validated" --> F["Safe ✓"]
```


## Prototype Pollution (Senior security topic)

**Prototype pollution = attacker shared prototype (jaise `Object.prototype`) mein property inject kar deta hai, jisse unrelated objects affect ho jaate hain.**

### Vulnerable deep-merge

```js
function unsafeMerge(target, source) {
  for (const key in source) {
    if (typeof source[key] === "object" && source[key] !== null) {
      if (!target[key]) target[key] = {};
      unsafeMerge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

const payload = JSON.parse('{"__proto__": {"isAdmin": true}}');
unsafeMerge({}, payload);

const normalUser = {};
console.log(normalUser.isAdmin); // true  ← har object ab "admin" hai!
```

**Kya hua:** `JSON.parse` ne `__proto__` naam ki **normal own key** banayi (pollution yahan nahi hua). Phir merge function ne `target["__proto__"]` access kiya – jo `Object.prototype` hai – aur usmein `isAdmin = true` daal diya.

> **Note:** `Object.assign({}, payload)` alone global `Object.prototype` ko pollute **nahi** karta – ye sirf us target object ka prototype badal deta hai. Real danger recursive merge / set-by-path functions mein hai (purane lodash `merge`, `set` versions mein ye bugs the).

### Real impact

```js
if (user.isAdmin) {
  // admin access – inherited isAdmin se bypass ho sakta hai!
}
```

### Prevention

1. Dangerous keys block karo: `__proto__`, `constructor`, `prototype`.
2. Own property check: `Object.hasOwn(user, "isAdmin")`.
3. Dictionary ke liye `Object.create(null)` ya `Map`.
4. Input ko schema se validate karo (Zod, Joi).
5. Updated, maintained libraries use karo.
6. Authorization kabhi inherited / user-controlled properties par mat rakho.

```js
function safeMerge(target, source) {
  for (const key of Object.keys(source)) {
    if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
    const value = source[key];
    if (value && typeof value === "object" && !Array.isArray(value)) {
      if (!Object.hasOwn(target, key)) target[key] = {};
      safeMerge(target[key], value);
    } else {
      target[key] = value;
    }
  }
  return target;
}
```


## Silly doubts (koi sawaal chhota nahi hota)

::: details Ye sirf theory hai ya real attack hai?
Real hai. Purane lodash, jQuery aur kai npm packages mein ye CVE aaye hain. npm audit inhi ko pakadta hai.
:::

::: details JSON.parse khud pollute karta hai?
Nahi. JSON.parse sirf __proto__ naam ki normal key banata hai. Pollution baad mein unsafe merge/set function karta hai.
:::

::: details Mujhe kya karna chahiye daily code mein?
Input ko schema se validate karo (Zod), libraries update rakho, aur permission checks own properties par karo.
:::
