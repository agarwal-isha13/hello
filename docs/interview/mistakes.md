# Common mistakes

| ❌ Mistake | ✅ Instead |
|---|---|
| Seedha code likhna, requirements skip | 3–5 min clarify, scope lock |
| Ek `ParkingManager` jisme saara logic | Responsibilities alag classes mein |
| Har jagah inheritance | IS-A test; warna composition |
| Pattern zabardasti (10 patterns ek design mein) | Jahan problem ho wahin pattern, naam ke saath reason |
| Public fields, koi validation nahi | `private` + methods jo rules check karein |
| `if (type === "CAR") … else if …` har jagah | Polymorphism / strategy / map |
| Status ke liye 4 booleans | Ek status enum + transitions |
| Chup chaap code likhna | Bolte hue likho |
| Concurrency ignore karna (booking, payments) | Kam se kam bolo: lock / atomic / DB constraint |
| Perfect code ke chakkar mein core adhoora | Pehle working core, phir polish |
| Interviewer ke hints ignore karna | Hint = direction; turant adapt karo |
| Database tables design karne lagna | LLD = classes; DB tab jab poocha jaaye |

## Silly doubts (koi sawaal chhota nahi hota)

::: details Agar code poora na ho paaye?
Core flow complete ho aur baaki ko bol ke explain karo (pseudo / TODO). Adhoore 10 features se behtar ek complete flow.
:::
