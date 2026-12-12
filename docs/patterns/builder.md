# Builder

<p class="lead">Creational pattern · complex object step by step</p>

::: tip Ek line mein
Bahut saare optional parts wale object ko **step by step** banao – readable chaining ke saath, bina 10-parameter constructor ke.
:::

**Real-life:** Subway sandwich: bread choose karo → cheese → sabzi → sauce → 'done'. Har step optional, end mein sandwich ready.

## Picture – UML class diagram

```mermaid
classDiagram
  class HttpRequest {
    +method string
    +url string
    +headers Record
    +body string
    +timeoutMs number
  }
  class RequestBuilder {
    -req Partial
    +url(u string) RequestBuilder
    +method(m string) RequestBuilder
    +header(k string, v string) RequestBuilder
    +body(b string) RequestBuilder
    +timeout(ms number) RequestBuilder
    +build() HttpRequest
  }
  RequestBuilder ..> HttpRequest : builds
```

## Problem – pattern ke bina

```ts
// ❌ "Telescoping constructor" – kaunsa argument kya hai? 😵
// new HttpRequest("POST", "/api/users", { "x": "1" }, '{"a":1}', 5000, true, false, 3);
```

## Code (TypeScript)

```ts
interface HttpRequest {
  method: "GET" | "POST" | "PUT" | "DELETE";
  url: string;
  headers: Record<string, string>;
  body?: string;
  timeoutMs: number;
}

class RequestBuilder {
  private req: Partial<HttpRequest> = { method: "GET", headers: {}, timeoutMs: 3000 };

  url(u: string) { this.req.url = u; return this; }               // return this → chaining
  method(m: HttpRequest["method"]) { this.req.method = m; return this; }
  header(k: string, v: string) { this.req.headers![k] = v; return this; }
  json(data: unknown) {
    this.req.body = JSON.stringify(data);
    return this.header("Content-Type", "application/json");
  }
  timeout(ms: number) { this.req.timeoutMs = ms; return this; }

  build(): HttpRequest {
    if (!this.req.url) throw new Error("url is required");     // validation ek jagah
    return { ...(this.req as HttpRequest) };
  }
}

const req = new RequestBuilder()
  .url("/api/users")
  .method("POST")
  .header("Authorization", "Bearer abc")
  .json({ name: "Isha" })
  .timeout(5000)
  .build();

console.log(req.method, req.url, req.timeoutMs); // POST /api/users 5000
console.log(req.headers);
// { Authorization: 'Bearer abc', 'Content-Type': 'application/json' }
console.log(req.body);                           // {"name":"Isha"}

try { new RequestBuilder().build(); } catch (e) { console.log((e as Error).message); }
// url is required
```

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Object ke bahut optional fields / steps hain | Object chhota hai (2–3 fields) – object literal kaafi |
| Creation ke time validation chahiye | Fields fixed aur sab required hain |
| Same process se alag representations (SQL query builder) | – |

## Real world mein kahan dikhta hai

- Query builders: Knex `knex('users').where(...).orderBy(...)`, Prisma
- `new URLSearchParams()` + append
- Test data builders (`aUser().withRole('admin').build()`)
- Axios config, Zod schemas `z.string().min(3).email()`

## Silly doubts (koi sawaal chhota nahi hota)

::: details JS mein object literal se hi kaam ho jaata hai, builder kyun?
Simple cases mein haan. Builder tab chamakta hai jab defaults, validation, aur steps ka order matter kare.
:::

::: details `return this` kyun likha har method mein?
Taaki agla method usi object par chain ho sake: `.url().method().build()`.
:::

::: details Director kya hota hai GoF mein?
Ek class jo builder steps ko fixed order mein call karti hai (jaise 'standard GET request banao'). Optional hai.
:::

## Interview questions

1. **Builder vs Factory?**  
   Factory decides *which* object to create in one call; Builder constructs *one complex object step by step*.
2. **Builder kaunsi problem solve karta hai?**  
   Telescoping constructors, many optional params, and invalid intermediate states.

## Quick quiz

1. Builder ka main fayda?  
   **A.** Ek hi object · **B.** Complex object readable steps mein · **C.** Fast · **D.** Inheritance
2. Chaining ke liye method kya return kare?  
   **A.** void · **B.** this · **C.** new object · **D.** null

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
