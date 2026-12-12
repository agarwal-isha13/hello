# Rate Limiter

<p class="lead">Medium · Patterns: Strategy (algorithms), Factory, Decorator/Middleware</p>

::: tip Pehle khud try karo
45 minute ka timer lagao. Requirements padh ke khud diagram aur code banao, phir neeche se milao.
:::

## Problem

API rate limiter: har user/IP ko limited requests per time window. Algorithms swappable hon: Fixed Window, Sliding Window Log, Token Bucket.

## Step 1 – Requirements

**Functional (must have):**

- `allow(key)` → true/false
- Config: limit + window (e.g. 5 req / 10 s)
- Multiple algorithms, same interface
- Per key (user/IP/API key) alag counters
- Express middleware ki tarah plug ho

**Out of scope (bol do):**

- Distributed (Redis) – follow-up
- Different limits per plan (extension)

**Clarifying questions (aur hamara assumption):**

| Question | Assumption |
|---|---|
| Burst allowed? | Token bucket burst deta hai; fixed window edges par double burst ka issue |
| Time source? | Inject clock (testing) |

## Step 2 – Entities

| Class / type | Responsibility |
|---|---|
| `RateLimiter` | interface allow(key) |
| `FixedWindowLimiter` | counter per window |
| `SlidingLogLimiter` | timestamps per key |
| `TokenBucketLimiter` | tokens refill over time |
| `rateLimitMiddleware` | decorator for handlers |

## Step 3 – Class diagram

```mermaid
classDiagram
  class RateLimiter {
    <<interface>>
    +allow(key string) boolean
  }
  class FixedWindowLimiter {
    -counts Map
  }
  class SlidingLogLimiter {
    -logs Map
  }
  class TokenBucketLimiter {
    -buckets Map
    -capacity number
    -refillPerMs number
  }
  RateLimiter <|.. FixedWindowLimiter
  RateLimiter <|.. SlidingLogLimiter
  RateLimiter <|.. TokenBucketLimiter
  Middleware --> RateLimiter
```

## Step 4 & 5 – Code (TypeScript)

```ts
type Clock = () => number;

interface RateLimiter { allow(key: string): boolean; }

class FixedWindowLimiter implements RateLimiter {
  private counts = new Map<string, { window: number; n: number }>();
  constructor(private limit: number, private windowMs: number, private now: Clock) {}
  allow(key: string) {
    const w = Math.floor(this.now() / this.windowMs);
    const c = this.counts.get(key);
    if (!c || c.window !== w) { this.counts.set(key, { window: w, n: 1 }); return true; }
    if (c.n < this.limit) { c.n++; return true; }
    return false;
  }
}

class SlidingLogLimiter implements RateLimiter {
  private logs = new Map<string, number[]>();
  constructor(private limit: number, private windowMs: number, private now: Clock) {}
  allow(key: string) {
    const t = this.now();
    const log = (this.logs.get(key) ?? []).filter(x => x > t - this.windowMs);
    const ok = log.length < this.limit;
    if (ok) log.push(t);
    this.logs.set(key, log);
    return ok;
  }
}

class TokenBucketLimiter implements RateLimiter {
  private buckets = new Map<string, { tokens: number; last: number }>();
  constructor(private capacity: number, private refillPerSec: number, private now: Clock) {}
  allow(key: string) {
    const t = this.now();
    const b = this.buckets.get(key) ?? { tokens: this.capacity, last: t };
    b.tokens = Math.min(this.capacity, b.tokens + ((t - b.last) / 1000) * this.refillPerSec);
    b.last = t;
    this.buckets.set(key, b);
    if (b.tokens >= 1) { b.tokens -= 1; return true; }
    return false;
  }
}

// Middleware-style decorator
type Handler = (req: { ip: string }) => string;
const rateLimited = (limiter: RateLimiter, h: Handler): Handler =>
  req => (limiter.allow(req.ip) ? h(req) : "429 Too Many Requests");

// ---------------- demo ----------------
let now = 0;
const clock = () => now;
const run = (name: string, l: RateLimiter, times: number[]) => {
  const res = times.map(t => { now = t; return l.allow("u1") ? "✓" : "✗"; });
  console.log(name.padEnd(13), res.join(" "));
};

// 3 requests per 1000 ms; requests at these times (ms):
const times = [0, 100, 200, 300, 990, 1010, 1020, 1030, 1040];
run("FixedWindow", new FixedWindowLimiter(3, 1000, clock), times);
run("SlidingLog", new SlidingLogLimiter(3, 1000, clock), times);
run("TokenBucket", new TokenBucketLimiter(3, 3, clock), times);
// FixedWindow   ✓ ✓ ✓ ✗ ✗ ✓ ✓ ✓ ✗
// SlidingLog    ✓ ✓ ✓ ✗ ✗ ✓ ✗ ✗ ✗
// TokenBucket   ✓ ✓ ✓ ✗ ✓ ✓ ✓ ✗ ✗

now = 5000;
const api = rateLimited(new FixedWindowLimiter(1, 1000, clock), () => "200 OK");
console.log(api({ ip: "1.1.1.1" }), api({ ip: "1.1.1.1" }), api({ ip: "2.2.2.2" }));
// 200 OK 429 Too Many Requests 200 OK
```

Dekho:

- **FixedWindow** ne window edge (1000 ms) ke aas-paas bahut kam time mein 3 + 3 requests allow kar di – **boundary burst problem**.
- **SlidingLog** ne strictly "kisi bhi 1000 ms mein max 3" rakha – sabse exact.
- **TokenBucket** ne time ke saath tokens refill kiye (3/sec), isliye 990 ms par tak bucket phir se bhar gaya – smooth average rate, controlled burst.

## Code walkthrough

1. Teeno algorithms ek interface – middleware ko farak nahi padta (Strategy).
2. Clock inject – deterministic demo aur tests.
3. Fixed window: sasta, par window boundary par 2× burst.
4. Sliding log: exact, par har key ke timestamps memory leta hai.
5. Token bucket: smooth rate + controlled burst; production APIs mein popular.

## Patterns & principles used

| Where | What |
|---|---|
| Algorithms | Strategy |
| rateLimited() | Decorator / middleware |
| Clock | DIP for testability |

## Step 6 – Extensions (interviewer poochega)

| Ask | How the design handles it |
|---|---|
| Per-plan limits (free 10/min, pro 100/min) | `LimiterFactory.for(plan)` / map of limiters |
| Distributed | Redis: INCR + EXPIRE (fixed), sorted set (sliding), Lua script (token bucket) – atomic |
| Return Retry-After header | `allow()` return `{ ok, retryAfterMs }` |

## Follow-up questions

::: details Memory kaise control karoge?
Purane keys TTL ke saath delete; sliding log ki jagah sliding window counter (do windows ka weighted average).
:::

::: details Kaunsa choose karoge?
General API: token bucket. Simple internal: fixed window. Strict exact: sliding log (kam traffic).
:::
