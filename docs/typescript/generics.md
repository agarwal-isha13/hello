# Generics

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Same logic, alag-alag types?"] -- no --> B["Normal type likho"]
  A -- yes --> C["Generic <T>"]
  C --> D{"T par koi shart chahiye? (id hona chahiye)"}
  D -- yes --> E["T extends { id: number }"]
  D -- no --> F["Plain <T>"]
```

## Problem

Users ke liye repository, products ke liye repository, orders ke liye repository… har ek ka same code? **Generics** se ek hi class, har type ke liye safe.

Real-life: Tiffin box. Box ek hi design ka hai, andar roti ho ya chawal – box ko farak nahi padta. `<T>` = andar kya hai.

## Generic function

```ts
function first<T>(items: T[]): T | undefined {
  return items[0];
}

const n = first([10, 20]);        // T = number
const s = first(["a", "b"]);      // T = string
console.log(n, s);                // 10 a
```

## Generic class – Repository (LLD favourite)

```ts
interface Entity { id: number; }

class InMemoryRepository<T extends Entity> {
  private items = new Map<number, T>();

  save(item: T): void {
    this.items.set(item.id, item);
  }

  findById(id: number): T | undefined {
    return this.items.get(id);
  }

  findAll(): T[] {
    return [...this.items.values()];
  }
}

interface User extends Entity { name: string; }
interface Product extends Entity { title: string; price: number; }

const users = new InMemoryRepository<User>();
users.save({ id: 1, name: "Isha" });

const products = new InMemoryRepository<Product>();
products.save({ id: 7, title: "Keyboard", price: 1999 });

console.log(users.findById(1)?.name);      // Isha
console.log(products.findAll().length);    // 1
// users.save({ id: 2, title: "x" });      // ❌ Error: title not in User
```

`T extends Entity` = **constraint**: "T kuch bhi ho, par uske paas `id: number` hona chahiye."

## Multiple type parameters – `Cache<K, V>`

```ts
class Cache<K, V> {
  private store = new Map<K, V>();
  set(key: K, value: V) { this.store.set(key, value); }
  get(key: K): V | undefined { return this.store.get(key); }
}

const cache = new Cache<string, number>();
cache.set("views", 120);
console.log(cache.get("views")); // 120
```

## `keyof` ke saath

```ts
function pluck<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const product = { id: 1, title: "Mouse", price: 499 };
console.log(pluck(product, "price"));   // 499
// pluck(product, "color");             // ❌ Error: "color" is not a key
```

## Generic interface – API response

```ts
interface ApiResponse<T> {
  data: T;
  error?: string;
}

const res: ApiResponse<string[]> = { data: ["a", "b"] };
console.log(res.data.length); // 2
```

## Silly doubts (koi sawaal chhota nahi hota)

::: details T hi kyun? Koi aur letter chalega?
Koi bhi naam chalega. Convention: T (type), K (key), V (value), E (element). Lambe naam bhi theek: `TItem`.
:::

::: details Generic aur any mein kya fark hai?
`any` type bhool jaata hai. Generic type yaad rakhta hai: `first([1,2])` ka result number hai, any nahi.
:::

::: details Har baar `<User>` likhna padega?
Nahi, TS mostly arguments se infer kar leta hai. Class banate waqt jab infer na ho sake tab likho.
:::

::: details Runtime par T ka pata chal sakta hai?
Nahi. Generics bhi types hain – compile ke baad gayab.
:::

## Quick quiz

1. `T extends { id: number }` ka matlab?  
   **A.** T number hai · **B.** T ke paas id: number hona chahiye · **C.** T optional hai · **D.** T class hai
2. Generic ka main fayda?  
   **A.** Speed · **B.** Ek code, kai types, type safety ke saath · **C.** Kam memory · **D.** Runtime checks

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
