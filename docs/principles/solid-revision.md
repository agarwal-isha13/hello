# Which principle is broken? + quiz

Code dekho aur upar se neeche sawaal poocho. Pehla "haan" tumhara answer hai.

<div class="diagram vertical">
<div class="qrow"><div class="bx q">Class ka kaam batane mein "aur" lagta hai? Ek change ke liye kai unrelated cheezein chhedni padti hain?</div><div class="arr">haan →</div><div class="bx bad">S – split the class</div></div>
<div class="down">▼ nahi</div>
<div class="qrow"><div class="bx q">Har naye type par wahi if/else ya switch badalna padta hai?</div><div class="arr">haan →</div><div class="bx bad">O – interface + new classes</div></div>
<div class="down">▼ nahi</div>
<div class="qrow"><div class="bx q">Child class throw karti hai, ajeeb result deti hai, ya instanceof check chahiye?</div><div class="arr">haan →</div><div class="bx bad">L – fix the hierarchy</div></div>
<div class="down">▼ nahi</div>
<div class="qrow"><div class="bx q">Class ko khaali ya "Not supported" methods likhne pad rahe hain?</div><div class="arr">haan →</div><div class="bx bad">I – split the interface</div></div>
<div class="down">▼ nahi</div>
<div class="qrow"><div class="bx q">Business logic andar hi new MySQL() / new Stripe() bana rahi hai? Test mushkil hai?</div><div class="arr">haan →</div><div class="bx bad">D – inject an interface</div></div>
<div class="down">▼ nahi</div>
<div class="bx good">Design theek lag raha hai ✓</div>
</div>

## Summary table

| Principle | Ek line | Signal (smell) | Fix |
|---|---|---|---|
| S | Ek class, ek wajah badalne ki | "aur" wali class, 500-line file | Classes split karo |
| O | Extend karo, modify nahi | Type par lamba if/switch | Interface + strategy |
| L | Child, parent ki jagah chale | Child throws, `instanceof` checks | Hierarchy/interface badlo |
| I | Chhote interfaces | Khaali / "Not supported" methods | Interface todo |
| D | Abstraction par depend | Andar `new ConcreteClass()` | Constructor injection |

## Interview questions

1. **SOLID kya hai?** Five object-oriented design principles (Robert C. Martin) that make code easier to change, extend and test.
2. **SRP ka "responsibility" matlab?** A reason to change – usually one actor/team that asks for changes. Not "one method".
3. **OCP ko kaise achieve karte ho?** Abstractions + polymorphism: Strategy pattern, plugins, decorators.
4. **LSP ka classic example?** Square extends Rectangle, ya Penguin extends Bird with `fly()`.
5. **ISP aur SRP mein fark?** SRP classes ke baare mein (ek kaam), ISP interfaces ke baare mein (clients ko sirf zaroori methods dikhein).
6. **DIP vs DI?** DIP = principle (abstractions par depend). DI = technique (dependencies bahar se pass karna).
7. **Kya hamesha SOLID follow karna chahiye?** Nahi. Small scripts ya prototypes par over-engineering ho jaata hai. Jahan change aane ki sambhavna ho wahan lagao.
8. **SOLID se testing kaise easy hoti hai?** DIP se fake/mock dependencies inject kar sakte ho; SRP se chhoti classes alag-alag test hoti hain.

## Practice Quiz

1. Ek `Invoice` class bill calculate karti hai, PDF banati hai **aur** email bhejti hai. Kaunsa principle toota?
   A. O   B. S   C. L   D. I
2. Har naye shipping provider par `calculateShipping()` mein naya `case` jodna padta hai. Kaunsa principle?
   A. O   B. D   C. I   D. S
3. `ReadOnlyFile extends File` aur `write()` mein error throw karta hai. Kaunsa?
   A. S   B. I   C. L   D. D
4. `Worker` interface mein `work()` aur `eat()` hain; `Robot` ko `eat()` khaali likhna padta hai. Kaunsa?
   A. I   B. O   C. S   D. L
5. `ReportService` ke andar `new PostgresClient()` hai aur unit test ke liye real database chahiye. Kaunsa?
   A. L   B. S   C. D   D. O
6. Dependency Injection kya hai?
   A. Ek principle   B. DIP achieve karne ki technique   C. Ek database   D. Inheritance ka type

::: details Answers (click to open)
**Answers:** 1-B · 2-A · 3-C (ISP bhi, par main problem: child parent ka wada todta hai) · 4-A · 5-C · 6-B
:::

## Homework (likh ke karo, phir mujhe bhejo)

1. Apne kaam ke project se ek aisi class dhoondo jo 2–3 kaam karti hai. Usse SRP ke hisaab se todo – before/after likho.
2. Parking lot fee calculation ko OCP ke saath design karo: `HourlyFee`, `WeekendFee`, `FlatFee`.
3. `Payment` interface banao aur `OrderService` mein constructor injection se pass karo (DIP). Ek `FakePayment` bhi banao test ke liye.
