# D – Dependency Inversion

## Meaning

**High-level code (business logic) ko low-level details (MySQL, Stripe, SMTP) par seedha depend nahi karna chahiye. Dono ek abstraction (interface) par depend karein.**

Real-life: Phone mein USB-C port hai. Phone ko nahi pata charger Samsung ka hai ya Mi ka – bas USB-C "interface" follow hona chahiye. Phone ne charger company se khud ko **azaad** kar liya.

## Flowchart – arrow ki direction ulti ho jaati hai

<div class="diagram">
<p class="cap"><b>Before</b> – tight coupling</p>
<div class="row">
<div class="bx">OrderService</div>
<div class="arr">→ new →</div>
<div class="bx bad">MySQLDatabase<br><small>badalna = OrderService badalna ✗</small></div>
</div>
<p class="cap"><b>After</b> – dono interface par depend</p>
<div class="row">
<div class="bx good">OrderService</div>
<div class="arr">→ uses →</div>
<div class="bx iface">«interface» Database</div>
<div class="arr">← implements ←</div>
<div class="bx">MySQL / Mongo / InMemory (test)</div>
</div>
</div>

## Bad code

```ts
class MySQLDatabase {
  save(data: string) { console.log(`MySQL: saved ${data}`); }
}

class OrderService {
  private db = new MySQLDatabase(); // hard-coded dependency

  placeOrder(item: string) {
    this.db.save(item);
  }
}
// MongoDB pe jaana hai? OrderService badlo.
// Test likhna hai? Real MySQL chahiye. ✗
```

## Good code

```ts
interface Database {
  save(data: string): void;
}

class MySQLDatabase implements Database {
  save(data: string) { console.log(`MySQL: saved ${data}`); }
}

class MongoDatabase implements Database {
  save(data: string) { console.log(`Mongo: saved ${data}`); }
}

class InMemoryDatabase implements Database {   // tests ke liye
  items: string[] = [];
  save(data: string) { this.items.push(data); }
}

class OrderService {
  constructor(private db: Database) {}         // bahar se milta hai

  placeOrder(item: string) {
    this.db.save(item);
  }
}

new OrderService(new MySQLDatabase()).placeOrder("Laptop"); // MySQL: saved Laptop
new OrderService(new MongoDatabase()).placeOrder("Phone");  // Mongo: saved Phone

// Unit test – bina real database ke
const fakeDb = new InMemoryDatabase();
new OrderService(fakeDb).placeOrder("Book");
console.log(fakeDb.items); // [ 'Book' ]
```

## DIP vs Dependency Injection (DI) – confuse mat karna

| Dependency Inversion (principle) | Dependency Injection (technique) |
|---|---|
| **Kya** – interface par depend karo | **Kaise** – dependency bahar se do |
| Design rule | Constructor / setter / DI container |
| Example: `OrderService` → `Database` interface | Example: `new OrderService(new MySQLDatabase())` |

DI ek tareeka hai DIP achieve karne ka. (NestJS jaise frameworks DI container dete hain jo ye objects khud bana ke inject karta hai.)

> **Signal:** Business class ke andar `new MySQLDatabase()`, `new StripeClient()`, `new Date()` jaise concrete objects seedhe ban rahe hain aur test likhna mushkil hai – DIP toot raha hai.


## Silly doubts (koi sawaal chhota nahi hota)

::: details Har class ke liye interface banana padega?
Nahi. Sirf un dependencies ke liye jo badal sakti hain ya test mein fake karni hain: database, payment, email, time, HTTP.
:::

::: details NestJS ka @Injectable DIP hai?
@Injectable aur constructor injection DI (technique) hai. Jab aap interface/token par depend karte ho, tab DIP (principle) follow hota hai.
:::

::: details new Date() bhi dependency hai?
Haan! Test mein time fix karna mushkil hota hai. Clock interface inject karo.
:::
