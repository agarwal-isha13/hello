# Singleton

<p class="lead">Creational pattern · poori app mein sirf ek object</p>

::: tip Ek line mein
Ek class ka **sirf ek hi object** bane, aur sab log usi ko use karein – ek global access point ke through.
:::

**Real-life:** Desh ka ek hi Prime Minister hota hai. Koi bhi department 'PM' ko contact kare, wahi ek insaan milta hai.

## Picture – UML class diagram

```mermaid
classDiagram
  class Logger {
    -instance$ Logger
    -logs string[]
    -Logger()
    +getInstance()$ Logger
    +log(msg string) void
  }
  Client1 ..> Logger : getInstance()
  Client2 ..> Logger : getInstance()
```

## Flow – runtime par kya hota hai

```mermaid
flowchart TD
  A["Logger.getInstance()"] --> B{"instance already exists?"}
  B -- no --> C["new Logger() – first and only time"]
  C --> D["Save in static instance"]
  B -- yes --> E["Return the same instance"]
  D --> E
```

## Code (TypeScript)

```ts
class Logger {
  private static instance: Logger | null = null;
  private logs: string[] = [];

  private constructor() {}                 // bahar se new Logger() ❌

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  log(msg: string) {
    this.logs.push(msg);
    console.log(`[${this.logs.length}] ${msg}`);
  }
}

const a = Logger.getInstance();
const b = Logger.getInstance();
a.log("App started");        // [1] App started
b.log("User logged in");     // [2] User logged in
console.log(a === b);        // true – same object
// new Logger();             // ❌ Error: constructor is private
```

### JavaScript ka simple tareeka – module singleton

```ts
// config.ts
class Config {
  apiUrl = "/api";
}
export const config = new Config();   // module ek hi baar load hota hai → ek hi object
```

Node/ES modules cache hote hain, isliye har `import { config }` same object deta hai. Zyada tar JS projects mein yahi kaafi hai.

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Sach mein ek hi resource chahiye: config, logger, connection pool | Sirf 'global variable' ki suvidha ke liye |
| Object banana mehenga hai aur share karna safe hai | Testing mein alag-alag instances chahiye (singleton tests ko jod deta hai) |

## Real world mein kahan dikhta hai

- Database connection pool (`mongoose` connection, `pg.Pool`)
- Logger (winston logger instance)
- Redux store – app mein ek store
- NestJS providers default singleton scope mein

## Common mistakes

- ❌ Har service ko Singleton bana dena  
  ✅ DI se ek instance pass karo – same fayda, testable
- ❌ Singleton mein mutable global state bhar dena  
  ✅ State kam rakho; tests ke beech reset ka tareeka do

## Silly doubts (koi sawaal chhota nahi hota)

::: details Constructor private kyun?
Taaki koi `new Logger()` karke doosra object na bana sake. Sirf `getInstance()` ka rasta bache.
:::

::: details Singleton anti-pattern kyun kehte hain?
Kyunki ye hidden global state hai: kaun kab badal raha hai pata nahi chalta, aur tests ek doosre ko affect karte hain.
:::

::: details Multi-thread mein problem?
Java mein do threads ek saath `getInstance()` karein toh do objects ban sakte hain. JS single-threaded hai, toh normally problem nahi.
:::

::: details Module export aur Singleton class mein kya better?
JS mein module export simple aur kaafi hai. Interview mein class version likho kyunki wo pattern clearly dikhata hai.
:::

## Interview questions

1. **Singleton kya hai?**  
   A creational pattern ensuring a class has only one instance and providing a global access point to it.
2. **JS mein kaise implement karte ho?**  
   Private constructor + static getInstance (TS), ya ek module jo ek instance export kare.
3. **Disadvantages?**  
   Global state, hidden dependencies, hard to test, tight coupling. Prefer DI with a single instance.
4. **Lazy vs eager singleton?**  
   Lazy: pehli baar maangne par bane (getInstance mein). Eager: app start par hi ban jaaye.

## Quick quiz

1. Singleton ka constructor kaisa hota hai?  
   **A.** public · **B.** private · **C.** static · **D.** abstract
2. `a === b` (dono getInstance se) ka result?  
   **A.** false · **B.** true · **C.** Error · **D.** undefined
3. JS mein sabse simple singleton?  
   **A.** Prototype · **B.** Module export of one instance · **C.** Abstract class · **D.** Mixin

::: details Answers (click to open)
1 → **B**  
2 → **B**  
3 → **B**
:::
