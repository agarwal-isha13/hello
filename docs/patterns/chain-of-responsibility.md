# Chain of Responsibility

<p class="lead">Behavioral pattern · request ko handlers ki line se guzaaro</p>

::: tip Ek line mein
Request ko **handlers ki chain** se guzaaro. Har handler decide kare – khud handle kare, ya aage bhej de.
:::

**Real-life:** Customer support: L1 agent → L2 → manager. Jo solve kar sake wahi solve kare, warna upar escalate.

## Picture – UML class diagram

```mermaid
classDiagram
  class Handler {
    <<abstract>>
    -next Handler
    +setNext(h Handler) Handler
    +handle(req Request) string
  }
  class AuthHandler
  class RateLimitHandler
  class ValidationHandler
  class Controller
  Handler <|-- AuthHandler
  Handler <|-- RateLimitHandler
  Handler <|-- ValidationHandler
  Handler <|-- Controller
  Handler --> Handler : next
```

## Flow – runtime par kya hota hai

```mermaid
flowchart LR
  R["Request"] --> A["Auth"]
  A -- ok --> B["Rate limit"]
  B -- ok --> C["Validation"]
  C -- ok --> D["Controller ✓"]
  A -- fail --> X1["401"]
  B -- fail --> X2["429"]
  C -- fail --> X3["400"]
```

## Code (TypeScript)

```ts
type Req = { token?: string; ip: string; body: { amount?: number } };

abstract class Handler {
  private next: Handler | null = null;
  setNext(h: Handler) { this.next = h; return h; }          // chaining
  handle(req: Req): string {
    return this.next ? this.next.handle(req) : "200 OK";
  }
}

class AuthHandler extends Handler {
  handle(req: Req) { return req.token === "secret" ? super.handle(req) : "401 Unauthorized"; }
}

class RateLimitHandler extends Handler {
  private hits = new Map<string, number>();
  handle(req: Req) {
    const n = (this.hits.get(req.ip) ?? 0) + 1;
    this.hits.set(req.ip, n);
    return n > 2 ? "429 Too Many Requests" : super.handle(req);
  }
}

class ValidationHandler extends Handler {
  handle(req: Req) {
    return req.body.amount && req.body.amount > 0 ? super.handle(req) : "400 Bad Request";
  }
}

const pipeline = new AuthHandler();
pipeline.setNext(new RateLimitHandler()).setNext(new ValidationHandler());

console.log(pipeline.handle({ ip: "1", body: { amount: 10 } }));                 // 401 Unauthorized
console.log(pipeline.handle({ token: "secret", ip: "1", body: {} }));            // 400 Bad Request
console.log(pipeline.handle({ token: "secret", ip: "1", body: { amount: 5 } })); // 200 OK
console.log(pipeline.handle({ token: "secret", ip: "1", body: { amount: 5 } })); // 429 Too Many Requests
```

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Request ko kai checks/steps se guzaarna (middleware) | Har request ko hamesha saare steps chahiye aur order fixed (simple function calls) |
| Handlers ka order/combination config se badalna | Chain bahut lambi – debug mushkil |
| Pata nahi kaun handle karega | – |

## Real world mein kahan dikhta hai

- Express/Koa middleware (`next()`)
- DOM event bubbling
- Logging levels (debug → info → error handlers)
- Approval workflows (leave: manager → HR → director)

## Silly doubts (koi sawaal chhota nahi hota)

::: details Express middleware isi pattern ka example hai?
Haan bilkul. Har middleware ya response bhej deta hai ya `next()` call karke aage bhejta hai.
:::

::: details Chain ke end tak koi handle na kare toh?
Default response do (jaise yahan '200 OK' ya '404') – warna request kho jaayegi.
:::

::: details Decorator aur Chain mein fark?
Decorator hamesha andar wale ko call karta hai aur kuch jodta hai. Chain ka handler beech mein **rok** sakta hai.
:::

## Interview questions

1. **Middleware kis pattern par hai?**  
   Chain of Responsibility – each handler processes or passes the request to the next.

## Quick quiz

1. Express `next()` kis pattern ka hissa hai?  
   **A.** Observer · **B.** Chain of Responsibility · **C.** Builder · **D.** Bridge
2. Handler request ko rok sakta hai?  
   **A.** Nahi · **B.** Haan, next call na karke · **C.** Sirf last · **D.** Sirf first

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
