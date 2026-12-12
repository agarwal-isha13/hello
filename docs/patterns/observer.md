# Observer

<p class="lead">Behavioral pattern · ek change, sabko khabar</p>

::: tip Ek line mein
Ek object (subject) badle toh uske saare **subscribers (observers)** ko apne aap notify ho jaaye – bina subject ko unki details jaane.
:::

**Real-life:** YouTube subscribe button. Channel video daalta hai → saare subscribers ko notification. Channel ko nahi pata tum kaun ho.

## Picture – UML class diagram

```mermaid
classDiagram
  class Subject {
    -observers Observer[]
    +subscribe(o Observer) Function
    +notify(event) void
  }
  class Observer {
    <<interface>>
    +update(event) void
  }
  class StockTicker
  class EmailAlert
  class Dashboard
  Subject <|-- StockTicker
  Subject o-- Observer
  Observer <|.. EmailAlert
  Observer <|.. Dashboard
```

## Flow – runtime par kya hota hai

```mermaid
flowchart LR
  A["ticker.setPrice('INFY', 1600)"] --> B["notify(event)"]
  B --> C["Dashboard.update"]
  B --> D["EmailAlert.update"]
  B --> E["Logger.update"]
```

## Code (TypeScript)

```ts
type PriceEvent = { symbol: string; price: number };

interface Observer<E> {
  update(event: E): void;
}

class Subject<E> {
  private observers = new Set<Observer<E>>();

  subscribe(o: Observer<E>) {
    this.observers.add(o);
    return () => this.observers.delete(o);   // unsubscribe function
  }

  protected notify(event: E) {
    this.observers.forEach(o => o.update(event));
  }
}

class StockTicker extends Subject<PriceEvent> {
  setPrice(symbol: string, price: number) {
    this.notify({ symbol, price });
  }
}

class Dashboard implements Observer<PriceEvent> {
  update(e: PriceEvent) { console.log(`📊 ${e.symbol}: ₹${e.price}`); }
}

class PriceAlert implements Observer<PriceEvent> {
  constructor(private limit: number) {}
  update(e: PriceEvent) {
    if (e.price > this.limit) console.log(`🚨 ${e.symbol} crossed ₹${this.limit}!`);
  }
}

const ticker = new StockTicker();
ticker.subscribe(new Dashboard());
const stopAlert = ticker.subscribe(new PriceAlert(1500));

ticker.setPrice("INFY", 1450);   // 📊 INFY: ₹1450
ticker.setPrice("INFY", 1600);   // 📊 INFY: ₹1600
                                 // 🚨 INFY crossed ₹1500!
stopAlert();                     // unsubscribe
ticker.setPrice("INFY", 1700);   // 📊 INFY: ₹1700
```

### Node.js built-in – EventEmitter

```ts
import { EventEmitter } from "node:events";

const orders = new EventEmitter();
orders.on("placed", (id: string) => console.log("send email for", id));
orders.on("placed", (id: string) => console.log("update stock for", id));
orders.emit("placed", "ORD-1");
// send email for ORD-1
// update stock for ORD-1
```

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Ek event par kai independent reactions | Sirf ek listener hai – seedha function call |
| Subject ko listeners ki details nahi jaanni | Order of execution critical hai (observers ka order guaranteed mat maano) |
| UI state change → kai components update | – |

## Real world mein kahan dikhta hai

- DOM `addEventListener`
- Node `EventEmitter`, streams
- Redux/Zustand `subscribe`, RxJS
- React `useSyncExternalStore`, Vue reactivity
- Pub-Sub systems (Kafka, Redis pub/sub) – distributed version

## Common mistakes

- ❌ Unsubscribe bhool jaana (React useEffect cleanup ke bina)  
  ✅ `subscribe` ka return function cleanup mein call karo – warna memory leak
- ❌ Observer ke andar heavy/slow kaam  
  ✅ Queue mein daalo ya async karo, warna subject block hoga

## Silly doubts (koi sawaal chhota nahi hota)

::: details Observer aur Pub-Sub same hain?
Close cousins. Observer mein subject observers ko directly jaanta hai. Pub-Sub mein beech mein broker/channel hota hai – publisher aur subscriber ek doosre ko jaante hi nahi.
:::

::: details Observer mein error aa jaaye toh?
forEach ruk sakta hai aur baaki observers miss honge. Har update ko try/catch mein wrap karo.
:::

::: details React mein ye kahan hai?
State library (`store.subscribe`), context changes, aur `useEffect` + event listeners.
:::

## Interview questions

1. **Observer kya hai?**  
   A one-to-many dependency: when the subject changes, all registered observers are notified automatically.
2. **Memory leak kaise hota hai?**  
   Observers never unsubscribed keep references alive (lapsed listener problem).

## Quick quiz

1. `button.addEventListener('click', fn)` kaunsa pattern?  
   **A.** Strategy · **B.** Observer · **C.** Factory · **D.** Adapter
2. Observer ka common bug?  
   **A.** Too fast · **B.** Unsubscribe bhoolna → memory leak · **C.** Too many classes · **D.** Inheritance

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
