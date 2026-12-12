# Proxy

<p class="lead">Structural pattern · asli object ke aage ek guard</p>

::: tip Ek line mein
Asli object ki jagah ek **stand-in** do jiska interface same ho, par jo access control kare – lazy loading, caching, permission, logging.
:::

**Real-life:** Celebrity ka manager. Tum seedha celebrity se nahi milti – manager check karta hai, appointment deta hai, kuch sawaal khud answer kar deta hai.

## Picture – UML class diagram

```mermaid
classDiagram
  class ImageService {
    <<interface>>
    +getImage(id string) string
  }
  class RealImageService {
    +getImage(id string) string
  }
  class CachingProxy {
    -real RealImageService
    -cache Map
    +getImage(id string) string
  }
  ImageService <|.. RealImageService
  ImageService <|.. CachingProxy
  CachingProxy --> RealImageService
  Client --> ImageService
```

## Flow – runtime par kya hota hai

```mermaid
flowchart TD
  A["Client: getImage('cat')"] --> B["Proxy"]
  B --> C{"In cache?"}
  C -- yes --> D["Return cached ⚡"]
  C -- no --> E["RealService.getImage (slow)"]
  E --> F["Store in cache"]
  F --> D
```

## Code (TypeScript)

```ts
interface ImageService {
  getImage(id: string): string;
}

class RealImageService implements ImageService {
  calls = 0;
  getImage(id: string) {
    this.calls++;                          // imagine: slow network call
    return `<image ${id}>`;
  }
}

class CachingProxy implements ImageService {
  private cache = new Map<string, string>();
  constructor(private real: RealImageService) {}

  getImage(id: string) {
    if (!this.cache.has(id)) {
      this.cache.set(id, this.real.getImage(id));
    }
    return this.cache.get(id)!;
  }
}

class AuthProxy implements ImageService {
  constructor(private inner: ImageService, private role: "admin" | "guest") {}
  getImage(id: string) {
    if (id.startsWith("private") && this.role !== "admin") return "403 Forbidden";
    return this.inner.getImage(id);
  }
}

const real = new RealImageService();
const service: ImageService = new AuthProxy(new CachingProxy(real), "guest");

console.log(service.getImage("cat"));        // <image cat>
console.log(service.getImage("cat"));        // <image cat>  (cache se)
console.log(service.getImage("private-1"));  // 403 Forbidden
console.log("real calls:", real.calls);      // real calls: 1
```

### JavaScript ka built-in `Proxy`

```ts
const user = { name: "Isha", age: 25 };

const validated = new Proxy(user, {
  set(target, prop, value) {
    if (prop === "age" && (typeof value !== "number" || value < 0)) {
      throw new Error("Invalid age");
    }
    (target as any)[prop] = value;
    return true;
  },
});

validated.age = 26;
console.log(user.age);                    // 26
try { validated.age = -1; } catch (e) { console.log((e as Error).message); } // Invalid age
```

Vue 3 ki reactivity isi `Proxy` par bani hai.

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Caching, lazy loading (heavy object tabhi banao jab zaroorat ho) | Extra layer ki zaroorat nahi – seedha call simple hai |
| Permission checks, rate limiting, logging | Proxy mein business logic bharna |
| Remote object ko local jaisa dikhana | – |

## Real world mein kahan dikhta hai

- JS `Proxy` (Vue 3 reactivity, MobX)
- HTTP caching / CDN
- ORM lazy-loaded relations
- API gateway (auth + rate limit before service)

## Silly doubts (koi sawaal chhota nahi hota)

::: details Proxy aur Decorator code mein same dikhte hain!
Haan, structure same. Purpose alag: Decorator naye features jodta hai; Proxy access control karta hai aur client ko pata bhi nahi chalna chahiye.
:::

::: details Nginx reverse proxy bhi yahi hai?
Same idea network level par: client asli server se seedha nahi baat karta, beech wala control karta hai.
:::

## Interview questions

1. **Proxy ke types?**  
   Virtual (lazy load), protection (auth), caching, remote, logging/smart reference.

## Quick quiz

1. Caching proxy ka fayda?  
   **A.** Kam code · **B.** Repeat calls real service tak nahi jaati · **C.** Naya interface · **D.** Inheritance
2. Proxy aur real object ka interface?  
   **A.** Alag · **B.** Same · **C.** Proxy ka bada · **D.** Koi nahi

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
