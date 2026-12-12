# Dependency injection in depth

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Class ko dependency chahiye (DB, Mailer, Clock)"] --> B{"Class khud new karti hai?"}
  B -- yes --> C["Tight coupling ✗ – test mushkil"]
  B -- no --> D["Bahar se di jaati hai ✓"]
  D --> E["Constructor injection (best default)"]
  D --> F["Setter / property injection (optional deps)"]
  D --> G["Method injection (per call)"]
  E --> H["Composition root: app start par sab wire karo"]
```

## Simple explanation

**Dependency Injection (DI) = class apni zaroorat ki cheezein khud nahi banati, bahar se maangti hai.**

Real-life: Restaurant ka chef. Chef khud sabzi ugaane nahi jaata – supplier deliver karta hai. Kal supplier badla, chef ko farak nahi padta.

## Teen tareeke

```ts
interface Clock { now(): Date; }
interface Mailer { send(to: string, body: string): void; }

// 1. Constructor injection – required deps (most common)
class ReminderService {
  constructor(private clock: Clock, private mailer: Mailer) {}

  remindIfMorning(user: string) {
    if (this.clock.now().getHours() < 12) {
      this.mailer.send(user, "Good morning! Revise SOLID today.");
      return true;
    }
    return false;
  }
}

// 2. Setter injection – optional deps
class Logger {
  private sink: (m: string) => void = () => {};
  setSink(fn: (m: string) => void) { this.sink = fn; }
  log(m: string) { this.sink(m); }
}

// 3. Method injection – differs per call
function exportReport(data: number[], format: (d: number[]) => string) {
  return format(data);
}

// ---- Composition root: yahan sab jodo ----
const fixedClock: Clock = { now: () => new Date("2026-01-01T09:00:00") };
const consoleMailer: Mailer = { send: (to, b) => console.log(`to ${to}: ${b}`) };

const svc = new ReminderService(fixedClock, consoleMailer);
console.log(svc.remindIfMorning("isha"));
// to isha: Good morning! Revise SOLID today.
// true

const logger = new Logger();
logger.setSink(m => console.log("[log]", m));
logger.log("started");                              // [log] started

console.log(exportReport([1, 2], d => d.join("|"))); // 1|2
```

## Testing – DI ka sabse bada fayda

```ts
interface Clock2 { now(): Date; }
class Greeter {
  constructor(private clock: Clock2) {}
  greet() { return this.clock.now().getHours() < 12 ? "Good morning" : "Good evening"; }
}

// test: time ko control karo
const morning = new Greeter({ now: () => new Date("2026-01-01T08:00:00") });
const evening = new Greeter({ now: () => new Date("2026-01-01T20:00:00") });
console.log(morning.greet(), "|", evening.greet()); // Good morning | Good evening
```

Bina DI ke (`new Date()` andar) ye test har time alag result dega.

## DI container (NestJS, InversifyJS)

Bade apps mein `new A(new B(new C()))` haath se likhna lamba ho jaata hai. **DI container** ye wiring khud karta hai:

```ts
// NestJS style (sirf dikhane ke liye)
// @Injectable() class OrderService {
//   constructor(private readonly repo: OrderRepository) {}
// }
```

Concept same hai – bas `new` framework karta hai.

## DI vs Service Locator

| DI | Service Locator |
|---|---|
| Dependencies constructor mein dikhti hain | Class andar se `Locator.get("db")` maangti hai |
| Test mein seedha fake pass | Global locator setup karna padta hai |
| Preferred | Hidden dependencies – avoid |

## Silly doubts (koi sawaal chhota nahi hota)

::: details DI aur DIP same hain?
Nahi. DIP principle hai (interface par depend karo). DI technique hai (bahar se pass karo). DI se DIP achieve hota hai.
:::

::: details Itne interfaces banane padenge?
Sirf un cheezon ke liye jo badalti hain ya test mein fake karni hain: DB, network, time, random, file system.
:::

::: details React mein DI kahan hai?
Props aur Context! Component ko data/functions bahar se milte hain.
:::

::: details Composition root kya hai?
App ka wo ek jagah (main.ts / app.module.ts) jahan saare objects bante aur jodte hain. Baaki code mein `new Service()` nahi.
:::

## Quick quiz

1. Required dependency ke liye best tareeka?  
   **A.** Global variable · **B.** Constructor injection · **C.** Setter injection · **D.** Service locator
2. `new Date()` ko inject karne ka fayda?  
   **A.** Speed · **B.** Time control karke test kar sakte ho · **C.** Kam code · **D.** Kuch nahi

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
