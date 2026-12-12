# Closures

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["outer() runs, creates let count = 0"] --> B["outer returns inner function"]
  B --> C["outer() is finished"]
  C --> D{"Does inner still use count?"}
  D -- yes --> E["count stays alive in the closure (backpack)"]
  D -- no --> F["count is garbage collected"]
  E --> G["Every call to inner() sees the same count"]
```


**Closure = ek function jo apne bahar ke variables yaad rakhta hai, chahe bahar wala function khatam ho chuka ho.**

Real-life: school bag. Tum ghar se nikal gayi, par bag mein jo rakha tha wo saath hai. Inner function bhi apne "ghar" (outer function) ke variables bag mein le jaata hai.

## Basic example

```js
function makeCounter() {
  let count = 0;              // outer variable
  return function () {        // inner function
    count++;
    return count;
  };
}

const next = makeCounter();
console.log(next()); // 1
console.log(next()); // 2
console.log(next()); // 3
```

**Line by line:**

1. `makeCounter()` chala, `count = 0` bana.
2. Usne inner function return kiya – aur `makeCounter` khatam.
3. Phir bhi `next()` ko `count` yaad hai. Yahi closure hai.

## Har call ka alag backpack

```js
const a = makeCounter();
const b = makeCounter();
a(); a();
console.log(a()); // 3
console.log(b()); // 1  – b ka apna count
```

## Use 1 – Private data (encapsulation without class)

```js
function createBankAccount(initial) {
  let balance = initial;                 // bahar se access nahi ho sakta
  return {
    deposit(amount) { balance += amount; return balance; },
    getBalance() { return balance; }
  };
}

const acc = createBankAccount(1000);
acc.deposit(500);
console.log(acc.getBalance()); // 1500
console.log(acc.balance);      // undefined
```

## Use 2 – debounce (search box)

```js
function debounce(fn, delay) {
  let timer;                              // closure yaad rakhta hai
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

const search = debounce(q => console.log("Searching", q), 300);
search("r"); search("re"); search("react"); // sirf "react" search hoga
```

## Use 3 – once()

```js
function once(fn) {
  let done = false, result;
  return (...args) => {
    if (!done) { done = true; result = fn(...args); }
    return result;
  };
}

const init = once(() => { console.log("Init!"); return 42; });
init(); // Init!
init(); // (kuch print nahi, 42 return)
```

## Classic interview trap – var in loop

```js
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}
// 3 3 3  – var ka ek hi i, sab callbacks wahi dekhte hain

for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log(j), 0);
}
// 0 1 2  – let har loop round mein naya j banata hai
```

## React mein stale closure

```jsx
function Timer() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setCount(count + 1);   // ✗ count hamesha 0 (pehle render ka closure)
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Fix: setCount(c => c + 1) – hamesha latest value
}
```

> **Interview definition:** A closure is a function bundled with references to its surrounding (lexical) scope, so it can access those variables even after the outer function has returned.


## Silly doubts (koi sawaal chhota nahi hota)

::: details Closure banane ke liye kuch special likhna padta hai?
Nahi. Jab bhi function ke andar function banta hai aur wo bahar ka variable use karta hai, closure apne aap ban jaata hai.
:::

::: details Kya har function closure hai?
Technically haan, har function apna surrounding scope yaad rakhta hai. Interview mein 'closure' tab bolte hain jab inner function outer function ke khatam hone ke baad bhi uske variables use kare.
:::

::: details Closure se memory leak ho sakta hai?
Haan, agar closure badi cheez (jaise bada array ya DOM node) ko pakde rahe aur closure khud kahin store ho (event listener). Listener hatao ya reference null karo.
:::

::: details Do baar makeCounter() call kiya toh count share hoga?
Nahi. Har call ka apna naya count banta hai. Do counters, do alag backpacks.
:::


## Quick quiz

1. const a = makeCounter(); const b = makeCounter(); a(); a(); b(); – b() kya return karega?  
   **A.** 3 · **B.** 1 · **C.** 2 · **D.** undefined
2. React mein stale closure kab hota hai?  
   **A.** Jab useState use karo · **B.** Jab effect/timer purani state value yaad rakhta hai · **C.** Jab props badlein · **D.** Kabhi nahi

::: details Answers (click to open)
1 → **B** – a aur b ke alag-alag count hain.  
2 → **B** – Effect jis render mein bana, us render ki values yaad rakhta hai.
:::
