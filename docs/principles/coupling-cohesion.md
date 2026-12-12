# Coupling & cohesion

## Flowchart – ek nazar mein

```mermaid
flowchart LR
  subgraph Good["Goal ✓"]
    G1["High cohesion: class ke andar sab related"]
    G2["Low coupling: classes kam jaanti hain ek doosre ko"]
  end
  subgraph Bad["Avoid ✗"]
    B1["Low cohesion: God class, sab kuch ek jagah"]
    B2["High coupling: ek change, das files tootein"]
  end
```

## Cohesion – class ke **andar** kitna mel hai

**High cohesion** = class ke saare methods ek hi kaam ke liye. `PriceCalculator` mein sirf price ke methods.
**Low cohesion** = `Utils` class jisme date format, email send, price calc, sab kuch.

## Coupling – classes ek **doosre par** kitna depend karti hain

**Low coupling** = class doosri class ke andar ki details nahi jaanti, sirf uska interface.
**High coupling** = ek class doosri ke private data, concrete class, ya internal structure par tiki hai.

Real-life: Mobile ka charger. USB-C (low coupling) – koi bhi charger chalega. Phone mein charger solder kar diya (high coupling) – charger kharab, phone bekaar.

## Example

```ts
// ❌ High coupling: Order knows MySQL details & email SMTP details
class OrderBad {
  place(item: string) {
    const sql = `INSERT INTO orders VALUES ('${item}')`;   // DB detail
    const smtp = { host: "smtp.x.com", port: 587 };        // email detail
    return [sql, smtp.host];
  }
}

// ✅ Low coupling + high cohesion
interface OrderStore { save(item: string): void; }
interface Notifier { notify(msg: string): void; }

class OrderService {                       // cohesive: only ordering flow
  constructor(private store: OrderStore, private notifier: Notifier) {}
  place(item: string) {
    this.store.save(item);
    this.notifier.notify(`Order placed: ${item}`);
  }
}

const memory: string[] = [];
const svc = new OrderService(
  { save: i => { memory.push(i); } },
  { notify: m => console.log(m) }
);
svc.place("Laptop");          // Order placed: Laptop
console.log(memory);          // [ 'Laptop' ]
```

## Types of coupling (weak → strong)

| Type | Example | Kitna bura |
|---|---|---|
| Data | Function ko sirf zaroori values pass | Best |
| Interface | Class interface par depend | Good |
| Concrete class | `new MySQLDb()` andar | Medium |
| Global state | Shared global variable | Bad |
| Content | Doosri class ka private data chhedna | Worst |

## Kaise pehchaanein

- Ek chhota change kitni files mein jaata hai? Zyada = high coupling.
- Class ka naam `Manager`, `Helper`, `Utils` aur 1000 lines? Low cohesion.
- Test likhne ke liye 5 cheezein mock karni padti hain? High coupling.

## Silly doubts (koi sawaal chhota nahi hota)

::: details Zero coupling possible hai?
Nahi. Classes ko saath kaam karna hai toh thoda coupling hoga. Goal hai sahi jagah (interfaces) par coupling.
:::

::: details Cohesion aur SRP same hain?
Bahut close. SRP rule hai ('ek reason to change'), high cohesion uska result hai.
:::

::: details Microservices mein bhi coupling hoti hai?
Haan – shared database, synchronous calls ki lambi chain. Same idea bade level par.
:::

## Quick quiz

1. Kaunsa sabse achha combination?  
   **A.** High coupling, high cohesion · **B.** Low coupling, high cohesion · **C.** Low coupling, low cohesion · **D.** High coupling, low cohesion
2. 1000-line `Utils` class kis cheez ki kami dikhati hai?  
   **A.** Coupling · **B.** Cohesion · **C.** Inheritance · **D.** Generics

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
