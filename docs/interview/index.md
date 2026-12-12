# The 6-step LLD framework

## 45 minutes ka map

```mermaid
flowchart TD
  S1["1. Clarify requirements (5 min)"] --> S2["2. Entities & relationships (5 min)"]
  S2 --> S3["3. Class diagram + key interfaces (5–8 min)"]
  S3 --> S4["4. Core flows / APIs (3 min)"]
  S4 --> S5["5. Code the core (15–20 min)"]
  S5 --> S6["6. Extend, edge cases, trade-offs (5 min)"]
```

## Step 1 – Clarify requirements

**Kabhi seedha code mat likho.** Pehle scope tay karo.

- **Functional:** system kya karega? (park, unpark, pay)
- **Out of scope:** kya nahi karna? (payment gateway integration, UI)
- **Constraints:** kitne floors, vehicle types, concurrency, single machine?

> Bolo: *"Main pehle requirements confirm kar leti hoon, phir core entities identify karungi."*

## Step 2 – Entities & relationships

Requirements ke **nouns** = classes, **verbs** = methods. Har pair: IS-A? HAS-A (owns / has)? uses?

## Step 3 – Class diagram + interfaces

Boxes + arrows (UML section). **Jo badalne wala hai use interface ke peeche rakho**: pricing, payment, notification, scheduling algorithm.

## Step 4 – Core flows

2–3 main use cases ka flow bolo ya sequence diagram: "park vehicle", "book seat".

## Step 5 – Code the core

- Enums/types → models → interfaces/strategies → service/manager → small demo `main()`.
- **Working core > adhoora perfect.** Saare getters/setters mat likho.
- Bolte hue likho – interviewer tumhari soch sunna chahta hai.

## Step 6 – Extend & trade-offs

Interviewer poochega: "Weekend pricing add karo", "2 log same seat book karein toh?". Dikhao ki design kahan se extend hota hai (naya strategy class), aur concurrency/consistency kaise handle karoge.

## Scoring – interviewer kya dekhta hai

| Area | Signal |
|---|---|
| Requirements | Sahi sawaal, scope control |
| OOP modelling | Sahi entities, relationships, encapsulation |
| Principles | SRP, OCP, DIP naturally use |
| Patterns | Sahi jagah, naam ke saath, zabardasti nahi |
| Code | Clean, runnable core, naming |
| Extensibility | Naya requirement chhote change se |
| Communication | Bolte hue sochna, trade-offs |

## Silly doubts (koi sawaal chhota nahi hota)

::: details Agar interviewer jaldi code maange?
Requirements 2 min mein, diagram 3 min mein – chhota rakho par skip mat karo. Bolo 'quick outline, then code'.
:::

::: details Kitni classes theek hain?
Usually 6–12. Har class ka clear kaam ho. 25 classes = over-engineering.
:::

::: details Database schema bhi banana hai?
LLD mein usually nahi. In-memory maps/repositories kaafi. Poochein toh repository interface dikha do.
:::
