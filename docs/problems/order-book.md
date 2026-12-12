# Stock Exchange Order Book

<p class="lead">Hard · Patterns: Priority queues, Strategy (order types), Observer (trades)</p>

::: tip Pehle khud try karo
45 minute ka timer lagao. Requirements padh ke khud diagram aur code banao, phir neeche se milao.
:::

## Problem

Ek stock ke liye limit order book banao. BUY aur SELL orders aate hain; price-time priority se match hote hain (best price pehle, same price par jo pehle aaya). Partial fills, cancel, aur trade events.

## Step 1 – Requirements

**Functional (must have):**

- Limit orders: side, price, qty
- Match: BUY price ≥ best SELL price (aur ulta)
- Price-time priority
- Partial fills; remaining qty book mein
- Cancel open order
- Market orders (best available, no rest)
- Trade events emit

**Out of scope (bol do):**

- Multiple symbols (one book per symbol)
- Persistence, risk checks

**Clarifying questions (aur hamara assumption):**

| Question | Assumption |
|---|---|
| Trade price? | Resting (book wale) order ka price |
| Market order bach jaaye? | Unfilled part cancel |

## Step 2 – Entities

| Class / type | Responsibility |
|---|---|
| `Order` | id, side, price, qty, time |
| `Trade` | buyId, sellId, price, qty |
| `PriceLevel queue` | FIFO per price |
| `OrderBook` | bids (desc), asks (asc), submit, cancel |
| `TradeListener` | Observer |

## Step 3 – Class diagram

```mermaid
classDiagram
  class OrderBook {
    -bids Map
    -asks Map
    +submit(o Order) Trade[]
    +cancel(id string) boolean
    +depth() object
  }
  class Order {
    +id string
    +side Side
    +type OrderType
    +price number
    +qty number
    +seq number
  }
  class Trade {
    +buyId string
    +sellId string
    +price number
    +qty number
  }
  class TradeListener {
    <<interface>>
    +onTrade(t Trade) void
  }
  OrderBook o-- Order
  OrderBook ..> Trade
  OrderBook --> TradeListener
```

## Step 4 & 5 – Code (TypeScript)

```ts
type Side = "BUY" | "SELL";
type OrderType = "LIMIT" | "MARKET";
interface Order { id: string; side: Side; type: OrderType; price: number; qty: number; seq: number; }
interface Trade { buyId: string; sellId: string; price: number; qty: number; }

class OrderBook {
  // price → FIFO queue of orders at that price (time priority)
  private bids = new Map<number, Order[]>();
  private asks = new Map<number, Order[]>();
  private index = new Map<string, Order>();
  private seq = 0;

  constructor(private onTrade: (t: Trade) => void = () => {}) {}

  private bestPrice(side: Side): number | undefined {
    const prices = [...(side === "BUY" ? this.bids : this.asks).keys()];
    if (!prices.length) return undefined;
    return side === "BUY" ? Math.max(...prices) : Math.min(...prices);
  }

  submit(input: Omit<Order, "seq" | "price"> & { price?: number }): Trade[] {
    const o: Order = { ...input, price: input.price ?? 0, seq: ++this.seq };
    const trades: Trade[] = [];
    const opposite = o.side === "BUY" ? this.asks : this.bids;
    const oppSide: Side = o.side === "BUY" ? "SELL" : "BUY";

    while (o.qty > 0) {
      const best = this.bestPrice(oppSide);
      if (best === undefined) break;
      const crosses = o.type === "MARKET" || (o.side === "BUY" ? o.price >= best : o.price <= best);
      if (!crosses) break;
      const queue = opposite.get(best)!;
      const resting = queue[0];
      const qty = Math.min(o.qty, resting.qty);
      const t: Trade = o.side === "BUY"
        ? { buyId: o.id, sellId: resting.id, price: best, qty }
        : { buyId: resting.id, sellId: o.id, price: best, qty };
      trades.push(t); this.onTrade(t);
      o.qty -= qty; resting.qty -= qty;
      if (resting.qty === 0) { queue.shift(); this.index.delete(resting.id); }
      if (!queue.length) opposite.delete(best);
    }

    if (o.qty > 0 && o.type === "LIMIT") {                        // rest on book
      const own = o.side === "BUY" ? this.bids : this.asks;
      own.set(o.price, [...(own.get(o.price) ?? []), o]);
      this.index.set(o.id, o);
    }
    return trades;
  }

  cancel(id: string): boolean {
    const o = this.index.get(id);
    if (!o) return false;
    const book = o.side === "BUY" ? this.bids : this.asks;
    const q = book.get(o.price)!.filter(x => x.id !== id);
    q.length ? book.set(o.price, q) : book.delete(o.price);
    this.index.delete(id);
    return true;
  }

  depth() {
    const sum = (m: Map<number, Order[]>) => [...m].map(([p, q]) => `${p}×${q.reduce((a, o) => a + o.qty, 0)}`);
    return {
      bids: sum(this.bids).sort((a, b) => parseFloat(b) - parseFloat(a)),
      asks: sum(this.asks).sort((a, b) => parseFloat(a) - parseFloat(b)),
    };
  }
}

// ---------------- demo ----------------
const book = new OrderBook(t => console.log(`  TRADE ${t.qty} @ ${t.price} (buy ${t.buyId}, sell ${t.sellId})`));
book.submit({ id: "s1", side: "SELL", type: "LIMIT", price: 101, qty: 5 });
book.submit({ id: "s2", side: "SELL", type: "LIMIT", price: 100, qty: 3 });
book.submit({ id: "s3", side: "SELL", type: "LIMIT", price: 100, qty: 4 });
book.submit({ id: "b1", side: "BUY", type: "LIMIT", price: 99, qty: 10 });
console.log(book.depth());   // { bids: [ '99×10' ], asks: [ '100×7', '101×5' ] }

book.submit({ id: "b2", side: "BUY", type: "LIMIT", price: 100, qty: 5 });
//   TRADE 3 @ 100 (buy b2, sell s2)     ← s2 came first at 100 (time priority)
//   TRADE 2 @ 100 (buy b2, sell s3)
book.submit({ id: "b3", side: "BUY", type: "MARKET", qty: 6 });
//   TRADE 2 @ 100 (buy b3, sell s3)
//   TRADE 4 @ 101 (buy b3, sell s1)
console.log(book.cancel("b1"), book.cancel("nope"));   // true false
console.log(book.depth());   // { bids: [], asks: [ '101×1' ] }
```

## Code walkthrough

1. Bids aur asks alag maps: price → FIFO queue. Best bid = max price, best ask = min price.
2. Match loop: jab tak incoming order cross karta hai, best level ke pehle order se fill.
3. Trade price = resting order ka price (exchange rule).
4. Market order: price check skip, bacha hua rest nahi hota.
5. `index` map se cancel O(1) lookup.

## Patterns & principles used

| Where | What |
|---|---|
| onTrade | Observer |
| LIMIT vs MARKET | Could be Strategy (crossing rule per type) |
| OrderBook | Encapsulated data structure |

## Step 6 – Extensions (interviewer poochega)

| Ask | How the design handles it |
|---|---|
| Fast best price | Sorted structure: heap / red-black tree / skip list (log n) instead of scanning keys |
| Stop-loss orders | Trigger list watched on each trade (Observer) → converts to market order |
| Multiple symbols | `Exchange` with `Map<symbol, OrderBook>` |
| IOC / FOK order types | TimeInForce strategy after matching loop |

## Follow-up questions

::: details Kyun price-time priority?
Fairness: best price pehle; same price par jo pehle aaya. Saare exchanges yahi use karte hain.
:::

::: details Float prices?
Real systems ticks/integers (paise) use karte hain – floating rounding se bachne ke liye.
:::

::: details Concurrency?
Ek symbol ka book single-threaded event loop (LMAX disruptor style) – lock ki zaroorat nahi, sequence order guaranteed.
:::
