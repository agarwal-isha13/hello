# Pub-Sub / Message Queue (mini Kafka)

<p class="lead">Hard · Patterns: Observer, Consumer groups, Offsets, Retry/DLQ</p>

::: tip Pehle khud try karo
45 minute ka timer lagao. Requirements padh ke khud diagram aur code banao, phir neeche se milao.
:::

## Problem

Topic-based messaging: publishers topic par messages bhejein; subscribers (consumer groups) apni speed se padhein. Har group ka apna offset; group ke andar ek message ek hi consumer ko. Failure par retry, phir dead-letter queue.

## Step 1 – Requirements

**Functional (must have):**

- Create topic; publish message (stored in order, append-only log)
- Consumer groups: har group har message dekhe; group ke andar round-robin
- Offsets per group (replay possible)
- Ack after processing; failure → retry up to N → DLQ
- Pull-based `poll()` processing

**Out of scope (bol do):**

- Partitions across machines, persistence, exactly-once (follow-up)

**Clarifying questions (aur hamara assumption):**

| Question | Assumption |
|---|---|
| Ordering guarantee? | Per topic (single partition) |
| Delivery? | At-least-once (retry ho sakta hai) |

## Step 2 – Entities

| Class / type | Responsibility |
|---|---|
| `Message` | offset, key, payload, attempts |
| `Topic` | append-only log |
| `ConsumerGroup` | offset, consumers, round-robin |
| `Consumer` | id + handler |
| `Broker` | topics, groups, publish, poll, DLQ |

## Step 3 – Class diagram

```mermaid
classDiagram
  class Broker {
    -topics Map
    -groups Map
    -dlq Map
    +createTopic(name) void
    +publish(topic, payload) number
    +subscribe(topic, group, consumer) void
    +poll(topic, group) Result
    +reset(topic, group, offset) void
  }
  class Topic {
    +name string
    -log Message[]
  }
  class ConsumerGroup {
    +name string
    -offset number
    -consumers Consumer[]
    -rr number
  }
  class Consumer {
    +id string
    +handle(m Message) void
  }
  Broker *-- Topic
  Broker *-- ConsumerGroup
  ConsumerGroup o-- Consumer
  Topic o-- Message
```

## Flow – poll with retry & DLQ

```mermaid
flowchart TD
  A["poll(topic, group)"] --> B{"message at group offset?"}
  B -- no --> Z["nothing to do"]
  B -- yes --> C["pick consumer (round-robin)"]
  C --> D{"handler succeeds?"}
  D -- yes --> E["ack: offset++"]
  D -- no --> F{"attempts < max?"}
  F -- yes --> G["keep offset, retry next poll"]
  F -- no --> H["move to DLQ, offset++"]
```

## Step 4 & 5 – Code (TypeScript)

```ts
interface Message<T = unknown> { offset: number; payload: T; publishedAt: number; }
type Handler = (m: Message) => void;

class Consumer {
  constructor(public readonly id: string, public readonly handle: Handler) {}
}

class ConsumerGroup {
  offset = 0;
  attempts = 0;                     // attempts for the message at current offset
  private rr = 0;
  readonly consumers: Consumer[] = [];
  constructor(public readonly name: string) {}
  next() { return this.consumers[this.rr++ % this.consumers.length]; }
}

class Broker {
  private topics = new Map<string, Message[]>();
  private groups = new Map<string, Map<string, ConsumerGroup>>();   // topic → group name → group
  readonly dlq = new Map<string, Message[]>();
  constructor(private maxAttempts = 3, private now = () => Date.now()) {}

  createTopic(name: string) {
    if (this.topics.has(name)) throw new Error("Topic exists");
    this.topics.set(name, []); this.groups.set(name, new Map()); this.dlq.set(name, []);
  }

  publish<T>(topic: string, payload: T): number {
    const log = this.topics.get(topic);
    if (!log) throw new Error(`No topic ${topic}`);
    log.push({ offset: log.length, payload, publishedAt: this.now() });   // append-only
    return log.length - 1;
  }

  subscribe(topic: string, group: string, c: Consumer) {
    const gs = this.groups.get(topic)!;
    if (!gs.has(group)) gs.set(group, new ConsumerGroup(group));
    gs.get(group)!.consumers.push(c);
  }

  /** Processes at most one message for the group. Returns what happened. */
  poll(topic: string, group: string): string {
    const g = this.groups.get(topic)?.get(group);
    const log = this.topics.get(topic)!;
    if (!g || !g.consumers.length) return "no consumers";
    const msg = log[g.offset];
    if (!msg) return "empty";
    const c = g.next();
    try {
      c.handle(msg);
      g.offset++; g.attempts = 0;                            // ack
      return `${c.id} ✓ #${msg.offset}`;
    } catch (e) {
      if (++g.attempts < this.maxAttempts) return `${c.id} ✗ #${msg.offset} (retry ${g.attempts})`;
      this.dlq.get(topic)!.push(msg);
      g.offset++; g.attempts = 0;
      return `#${msg.offset} → DLQ`;
    }
  }

  drain(topic: string, group: string) {
    const out: string[] = [];
    for (let r = this.poll(topic, group); r !== "empty" && r !== "no consumers"; r = this.poll(topic, group)) out.push(r);
    return out;
  }

  reset(topic: string, group: string, offset: number) {          // replay
    this.groups.get(topic)!.get(group)!.offset = offset;
  }
}

// ---------------- demo ----------------
const broker = new Broker(3, () => 0);
broker.createTopic("orders");
for (const id of ["A", "B", "C", "D"]) broker.publish("orders", { id, amount: id === "C" ? -1 : 100 });

// group 1: email service with 2 workers (load shared)
broker.subscribe("orders", "email", new Consumer("mail-1", () => {}));
broker.subscribe("orders", "email", new Consumer("mail-2", () => {}));
// group 2: billing – rejects negative amounts
broker.subscribe("orders", "billing", new Consumer("bill-1", m => {
  if ((m.payload as { amount: number }).amount < 0) throw new Error("bad amount");
}));

console.log(broker.drain("orders", "email"));
// [ 'mail-1 ✓ #0', 'mail-2 ✓ #1', 'mail-1 ✓ #2', 'mail-2 ✓ #3' ]
console.log(broker.drain("orders", "billing"));
// [ 'bill-1 ✓ #0', 'bill-1 ✓ #1', 'bill-1 ✗ #2 (retry 1)', 'bill-1 ✗ #2 (retry 2)', '#2 → DLQ', 'bill-1 ✓ #3' ]
console.log(broker.dlq.get("orders")!.map(m => m.offset));   // [ 2 ]

broker.reset("orders", "email", 2);                           // replay from offset 2
console.log(broker.drain("orders", "email"));                 // [ 'mail-1 ✓ #2', 'mail-2 ✓ #3' ]
```

## Code walkthrough

1. Topic = append-only log; messages delete nahi hote, har group ka apna offset (Kafka model).
2. Do groups same messages independently padhte hain (email aur billing).
3. Group ke andar round-robin – load balancing.
4. Ack = offset aage. Failure par offset wahi (at-least-once), max attempts ke baad DLQ.
5. Offset reset = replay (bug fix ke baad purane events dobara process).

## Patterns & principles used

| Where | What |
|---|---|
| Publish/subscribe | Observer (decoupled via broker = Pub-Sub) |
| Consumer selection | Round-robin Strategy |
| Broker | Mediator / Facade |

## Step 6 – Extensions (interviewer poochega)

| Ask | How the design handles it |
|---|---|
| Partitions | Topic = N logs; partition = hash(key) % N; ordering per key; one consumer per partition per group |
| Push model | Broker calls handlers on publish (Observer) – simpler but no backpressure |
| Retention | Delete messages older than X days / beyond all group offsets |
| Async handlers | poll returns Promise; in-flight limit per consumer |

## Follow-up questions

::: details At-most-once vs at-least-once vs exactly-once?
Ack before processing = at-most-once (loss). Ack after = at-least-once (duplicates) → consumers idempotent banao. Exactly-once = idempotency + transactions.
:::

::: details Kafka vs RabbitMQ?
Kafka: log, replay, consumer offsets, high throughput. RabbitMQ: queue, message delete after ack, routing rules.
:::

::: details Consumer crash between process and ack?
Message dobara aayega (at-least-once) – isliye idempotency key.
:::
