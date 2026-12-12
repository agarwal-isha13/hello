# Interfaces vs type aliases

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Naya type banana hai"] --> B{"Class implement karegi? Object ka shape/contract?"}
  B -- yes --> C["interface"]
  B -- no --> D{"Union, tuple, function type, ya mapped type?"}
  D -- yes --> E["type alias"]
  D -- no --> F["Dono chalega – team ka rule follow karo"]
```

## Interface – object ka contract

```ts
interface User {
  readonly id: number;   // ek baar set, phir change nahi
  name: string;
  email?: string;        // optional
}

const u: User = { id: 1, name: "Isha" };
// u.id = 2;             // ❌ Error: id is read-only
console.log(u.name);     // Isha
```

## Type alias – kisi bhi type ko naam

```ts
type Status = "PENDING" | "PAID" | "FAILED";        // union – sirf type kar sakta hai
type Point = [number, number];                      // tuple
type Handler = (event: string) => void;             // function type
type Product = { id: number; title: string };       // object – interface jaisa

const s: Status = "PAID";
const onClick: Handler = e => console.log("clicked", e);
onClick(s);   // clicked PAID
```

## Extend karna

```ts
interface Animal { name: string; }
interface Dog extends Animal { breed: string; }       // interface extends

type Vehicle = { wheels: number };
type Car = Vehicle & { brand: string };              // type uses & (intersection)

const d: Dog = { name: "Tommy", breed: "Lab" };
const c: Car = { wheels: 4, brand: "BMW" };
console.log(d.breed, c.brand); // Lab BMW
```

## Class + interface (LLD ka main use)

```ts
interface Notifier {
  send(to: string, msg: string): void;
}

interface Retryable {
  maxRetries: number;
}

class EmailNotifier implements Notifier, Retryable {   // multiple interfaces ✓
  maxRetries = 3;
  send(to: string, msg: string) {
    console.log(`Email → ${to}: ${msg}`);
  }
}

new EmailNotifier().send("isha", "Hi"); // Email → isha: Hi
```

## Declaration merging (sirf interface)

```ts
interface Config { apiUrl: string; }
interface Config { timeout: number; }   // same naam – dono merge ho gaye

const cfg: Config = { apiUrl: "/api", timeout: 5000 };
console.log(Object.keys(cfg)); // [ 'apiUrl', 'timeout' ]
```

Libraries isse extend karti hain (jaise Express ka `Request` interface). Type alias mein same naam dobara = error.

## Comparison

| Feature | `interface` | `type` |
|---|---|---|
| Object shape | ✅ | ✅ |
| `implements` in class | ✅ | ✅ (object type ho toh) |
| Union / tuple / function | ❌ | ✅ |
| Extend | `extends` | `&` |
| Declaration merging | ✅ | ❌ |
| Error messages | Usually saaf | Kabhi-kabhi lambe |

## Silly doubts (koi sawaal chhota nahi hota)

::: details Kaunsa use karun – sach mein?
Classes ke contracts aur objects ke liye `interface`. Union/function types ke liye `type`. Bas itna yaad rakho.
:::

::: details Interface runtime par dikhega?
Nahi, compile ke baad poora gayab. Isliye `instanceof Notifier` nahi kar sakte.
:::

::: details Interface mein method ka code likh sakte hain?
Nahi, sirf signature. Code chahiye toh abstract class.
:::

::: details ? aur | undefined mein fark?
`email?: string` – property ho bhi sakti hai, na bhi. `email: string | undefined` – property honi chahiye, value undefined ho sakti hai.
:::

## Quick quiz

1. Union type (`'A' | 'B'`) kisse banta hai?  
   **A.** interface · **B.** type · **C.** class · **D.** enum only
2. Ek class kitne interfaces implement kar sakti hai?  
   **A.** 1 · **B.** 2 · **C.** Jitne chahe · **D.** 0
3. Same naam ke do interface likhe toh?  
   **A.** Error · **B.** Merge · **C.** Pehla jeet-ta · **D.** Doosra jeet-ta

::: details Answers (click to open)
1 → **B**  
2 → **C**  
3 → **B** – Declaration merging.
:::
