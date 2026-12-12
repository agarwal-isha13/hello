# Event loop

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Run all sync code (call stack)"] --> B{"Call stack empty?"}
  B -- no --> A
  B -- yes --> C["Run ALL microtasks: Promise.then, await"]
  C --> D["Run ONE macrotask: setTimeout, click"]
  D --> A
```


**JavaScript ek time par ek hi kaam karti hai (single thread). Event loop decide karta hai ki agla kaam kaunsa chalega.**

Real-life: ek counter, ek cashier. Line mein log khade hain. VIP line (promises) normal line (setTimeout) se pehle serve hoti hai, par jo abhi counter par hai (sync code) uska kaam pehle poora hoga.

## Teen hisse

| Part | Kya hai | Example |
|---|---|---|
| Call stack | Abhi chal raha code | normal function calls |
| Microtask queue | VIP line | `Promise.then`, `await` ke baad ka code, `queueMicrotask` |
| Macrotask queue | Normal line | `setTimeout`, `setInterval`, clicks, I/O |

**Order:** sync code poora → **saare** microtasks → **ek** macrotask → phir se microtasks → ...

## Example 1

```js
console.log("1: start");

setTimeout(() => console.log("4: timeout"), 0);

Promise.resolve().then(() => console.log("3: promise"));

console.log("2: end");

// 1: start
// 2: end
// 3: promise
// 4: timeout
```

## Example 2 – async/await

```js
async function load() {
  console.log("A");
  await null;          // baaki function microtask ban gaya
  console.log("C");
}

load();
console.log("B");
// A B C
```

## Example 3 – nesting (interview favourite)

```js
setTimeout(() => console.log("T1"), 0);

Promise.resolve().then(() => {
  console.log("P1");
  setTimeout(() => console.log("T2"), 0);
  Promise.resolve().then(() => console.log("P2"));
});

console.log("S");
// S P1 P2 T1 T2
```

**Kyun?** S sync. Phir microtasks: P1, aur P1 ke andar bana P2 bhi isi round mein. Phir macrotasks order mein: T1, T2.

## Blocking ka problem

```js
const start = Date.now();
while (Date.now() - start < 3000) {} // 3 second tak sab ruk gaya
console.log("done");
```

Browser freeze ho jaata hai, Node server koi request nahi le sakta. Heavy kaam ke liye Web Worker / worker_threads ya chunks mein todo.

## Node.js note

Node mein extra phases hain (timers, I/O, `setImmediate`) aur `process.nextTick` promises se bhi pehle chalta hai. Basic rule same: sync → microtasks → macrotasks.

> **Interview definition:** The event loop continuously checks the call stack; when it is empty it drains the microtask queue, then takes the next macrotask, allowing single-threaded JavaScript to handle async work without blocking.


## Silly doubts (koi sawaal chhota nahi hota)

::: details setTimeout(fn, 0) turant kyun nahi chalta?
0 ka matlab 'jaldi se jaldi', turant nahi. Pehle saara sync code aur saare promises khatam honge, tab timer ki baari aayegi.
:::

::: details JavaScript single thread hai toh fetch parallel kaise hota hai?
Network ka kaam browser/Node ke andar alag threads mein hota hai. JS sirf result aane par callback chalati hai.
:::

::: details await poore program ko rok deta hai?
Nahi. Sirf us async function ka baaki hissa rukta hai. Baaki code chalta rehta hai.
:::

::: details Microtask aur macrotask yaad kaise rakhun?
Promise = VIP line (micro, pehle). setTimeout/events = normal line (macro, baad mein).
:::


## Quick quiz

1. console.log(1); setTimeout(()=>console.log(2)); Promise.resolve().then(()=>console.log(3)); console.log(4); – output?  
   **A.** 1 2 3 4 · **B.** 1 4 3 2 · **C.** 1 3 4 2 · **D.** 1 4 2 3
2. Ek bahut lamba for-loop kya karega?  
   **A.** Kuch nahi · **B.** Page/server ko block kar dega · **C.** Background mein chalega · **D.** Error dega

::: details Answers (click to open)
1 → **B** – Sync (1,4) → microtask (3) → macrotask (2).  
2 → **B** – Single thread busy hai toh koi aur kaam nahi ho sakta.
:::
