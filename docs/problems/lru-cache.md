# LRU Cache

<p class="lead">Easy · Patterns: HashMap + Doubly Linked List, Generics</p>

::: tip Pehle khud try karo
45 minute ka timer lagao. Requirements padh ke khud diagram aur code banao, phir neeche se milao.
:::

## Problem

Fixed capacity wala cache banao. `get(key)` aur `put(key, value)` dono **O(1)** mein. Capacity full ho toh **Least Recently Used** item hatao.

## Step 1 – Requirements

**Functional (must have):**

- `get(key)` – value ya undefined; access karne se item 'recent' ho jaaye
- `put(key, value)` – insert/update; full hone par LRU evict
- Dono operations O(1)
- Generic keys/values

**Out of scope (bol do):**

- Thread safety across processes
- TTL (extension)

**Clarifying questions (aur hamara assumption):**

| Question | Assumption |
|---|---|
| Capacity 0 ho toh? | Constructor mein error |
| Update existing key – recent maana jaaye? | Haan |
| Eviction par callback? | Optional extension |

## Step 2 – Entities

| Class / type | Responsibility |
|---|---|
| `Node<K,V>` | key, value, prev, next |
| `DoublyLinkedList` | addToFront, remove, removeLast – O(1) |
| `LRUCache<K,V>` | `Map<K, Node>` + list; get/put |

## Step 3 – Class diagram

```mermaid
classDiagram
  class LRUCache {
    -capacity number
    -map Map
    -list DoublyLinkedList
    +get(key K) V
    +put(key K, value V) void
  }
  class DoublyLinkedList {
    -head Node
    -tail Node
    +addFront(n Node) void
    +remove(n Node) void
    +removeLast() Node
  }
  class Node {
    +key K
    +value V
    +prev Node
    +next Node
  }
  LRUCache *-- DoublyLinkedList
  LRUCache --> Node : map values
  DoublyLinkedList o-- Node
```

## Picture – most recent left, least recent right

```mermaid
flowchart LR
  H["head (dummy)"] <--> A["c: 3 (most recent)"] <--> B["a: 1"] <--> C["b: 2 (LRU)"] <--> T["tail (dummy)"]
```

## Step 4 & 5 – Code (TypeScript)

```ts
class Node<K, V> {
  prev: Node<K, V> | null = null;
  next: Node<K, V> | null = null;
  constructor(public key: K, public value: V) {}
}

class DoublyLinkedList<K, V> {
  private head = new Node<K, V>(null as K, null as V);   // dummy sentinels = no null checks
  private tail = new Node<K, V>(null as K, null as V);
  constructor() { this.head.next = this.tail; this.tail.prev = this.head; }

  addFront(n: Node<K, V>) {
    n.next = this.head.next;
    n.prev = this.head;
    this.head.next!.prev = n;
    this.head.next = n;
  }
  remove(n: Node<K, V>) {
    n.prev!.next = n.next;
    n.next!.prev = n.prev;
  }
  removeLast(): Node<K, V> | null {
    const last = this.tail.prev!;
    if (last === this.head) return null;
    this.remove(last);
    return last;
  }
  keys(): K[] {
    const out: K[] = [];
    for (let n = this.head.next; n && n !== this.tail; n = n.next) out.push(n.key);
    return out;
  }
}

class LRUCache<K, V> {
  private map = new Map<K, Node<K, V>>();
  private list = new DoublyLinkedList<K, V>();

  constructor(private capacity: number, private onEvict?: (k: K, v: V) => void) {
    if (capacity <= 0) throw new Error("capacity must be > 0");
  }

  get(key: K): V | undefined {
    const node = this.map.get(key);
    if (!node) return undefined;
    this.list.remove(node);          // move to front = most recent
    this.list.addFront(node);
    return node.value;
  }

  put(key: K, value: V): void {
    const existing = this.map.get(key);
    if (existing) {
      existing.value = value;
      this.list.remove(existing);
      this.list.addFront(existing);
      return;
    }
    if (this.map.size === this.capacity) {
      const lru = this.list.removeLast()!;
      this.map.delete(lru.key);
      this.onEvict?.(lru.key, lru.value);
    }
    const node = new Node(key, value);
    this.list.addFront(node);
    this.map.set(key, node);
  }

  order() { return this.list.keys(); }   // for debugging: most → least recent
}

// ---------------- demo ----------------
const cache = new LRUCache<string, number>(2, (k) => console.log(`evicted ${k}`));
cache.put("a", 1);
cache.put("b", 2);
console.log(cache.get("a"));   // 1   (a is now most recent)
cache.put("c", 3);             // evicted b
console.log(cache.get("b"));   // undefined
console.log(cache.order());    // [ 'c', 'a' ]
cache.put("a", 10);            // update → recent
cache.put("d", 4);             // evicted c
console.log(cache.order());    // [ 'd', 'a' ]
```

### JS shortcut – Map insertion order

```ts
class TinyLRU<K, V> {
  private m = new Map<K, V>();
  constructor(private cap: number) {}
  get(k: K) {
    if (!this.m.has(k)) return undefined;
    const v = this.m.get(k)!;
    this.m.delete(k); this.m.set(k, v);          // re-insert = most recent
    return v;
  }
  put(k: K, v: V) {
    this.m.delete(k);
    this.m.set(k, v);
    if (this.m.size > this.cap) this.m.delete(this.m.keys().next().value as K); // oldest
  }
}
const t = new TinyLRU<number, string>(2);
t.put(1, "one"); t.put(2, "two"); t.get(1); t.put(3, "three");
console.log(t.get(2), t.get(1)); // undefined one
```

Interview mein pehle linked-list version likho (concept dikhta hai), phir bolo JS Map shortcut bhi hai.

## Code walkthrough

1. Map key → node deta hai O(1) mein; linked list order rakhti hai O(1) mein. Dono saath = O(1) get + put.
2. Dummy head/tail se edge cases (khaali list, ek node) ke if-else khatam.
3. `get` aur update dono node ko front par le jaate hain.
4. Full hone par `removeLast()` – tail ke paas wala = least recently used.
5. `onEvict` callback – extension point (logging, write-back).

## Patterns & principles used

| Where | What |
|---|---|
| Generic `<K, V>` | Reusable data structure |
| Linked list hidden inside | Encapsulation |
| onEvict | Observer-style hook |

## Step 6 – Extensions (interviewer poochega)

| Ask | How the design handles it |
|---|---|
| TTL per key | Node mein `expiresAt`; get par expired ho toh delete + undefined |
| LFU instead of LRU | EvictionPolicy interface: LRUPolicy, LFUPolicy (Strategy) |
| Thread/async safe | Single process mein JS ops synchronous hain – safe. Distributed ho toh Redis (built-in LRU) |

## Follow-up questions

::: details Array se kyun nahi?
Array mein beech se remove/move O(n) hai. Linked list mein O(1).
:::

::: details Map ki ordering guaranteed hai?
Haan, JS Map insertion order maintain karta hai – isliye shortcut kaam karta hai.
:::

::: details Real world mein LRU kahan?
Browser cache, CDN, Redis `allkeys-lru`, DB buffer pool, React Query cache.
:::

## Silly doubts (koi sawaal chhota nahi hota)

::: details Sentinel / dummy node kya hai?
Fake head aur tail nodes jo hamesha rehte hain. Isse 'list khaali hai?' jaise checks nahi likhne padte.
:::

::: details `null as K` kya trick hai?
Dummy nodes ke liye koi asli key/value nahi – TS ko bata rahe hain ki theek hai. Ye nodes kabhi bahar nahi jaate.
:::
