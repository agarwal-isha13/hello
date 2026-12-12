# Drawing UML fast in interviews

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Requirements clear karo (5 min)"] --> B["Nouns likho → classes"]
  B --> C["Verbs likho → methods"]
  C --> D["Boxes draw karo – sirf naam"]
  D --> E["Relationships: IS-A? HAS-A? uses?"]
  E --> F["Key attributes + methods add karo"]
  F --> G["Patterns mark karo (Strategy, Observer…)"]
  G --> H["Code shuru"]
```

## 10-minute recipe

1. **Nouns → classes:** "A parking lot has floors, spots; vehicles park; a ticket is issued…" → `ParkingLot, Floor, Spot, Vehicle, Ticket`.
2. **Verbs → methods:** park, unpark, issueTicket, calculateFee.
3. **Boxes first, details later.** Sirf naam wale boxes, phir arrows.
4. **Relationships:** har pair ke liye – IS-A (triangle)? owns (filled diamond)? has (empty diamond)? uses (arrow)?
5. **Attributes:** sirf jo design ke liye zaroori (spot type, status).
6. **Interfaces/abstract:** jo badalne wala hai (FeeStrategy, PaymentMethod) – `<<interface>>` lagao.
7. **Bolte jao:** "Fee calculation ko interface banaya taaki weekend pricing bina ParkingLot badle add ho."

## Example – Parking lot (first draft)

```mermaid
classDiagram
  class ParkingLot {
    -floors Floor[]
    +park(v Vehicle) Ticket
    +unpark(t Ticket) number
  }
  class Floor {
    -spots Spot[]
    +findSpot(type) Spot
  }
  class Spot {
    -type SpotType
    -vehicle Vehicle
  }
  class Vehicle {
    <<abstract>>
    +number string
    +type VehicleType
  }
  class Car
  class Bike
  class Ticket {
    +id string
    +entryTime Date
  }
  class FeeStrategy {
    <<interface>>
    +calc(t Ticket) number
  }
  class HourlyFee
  ParkingLot "1" *-- "1..*" Floor
  Floor "1" *-- "*" Spot
  Spot --> "0..1" Vehicle
  Vehicle <|-- Car
  Vehicle <|-- Bike
  ParkingLot ..> Ticket
  ParkingLot --> FeeStrategy
  FeeStrategy <|.. HourlyFee
```

## Checklist before coding

- [ ] Har class ka ek kaam (SRP)?
- [ ] Badalne wali cheez interface ke peeche (OCP/DIP)?
- [ ] Inheritance sirf sacha IS-A?
- [ ] Multiplicity sahi (1, 0..1, *)?
- [ ] Koi God class (`ParkingManager` sab kuch) toh nahi?

## Silly doubts (koi sawaal chhota nahi hota)

::: details Diagram galat ho gaya toh?
Normal hai. Bolo 'let me refine this' aur sudhaaro. Interviewer iteration dekhna pasand karte hain.
:::

::: details Kitna time diagram par?
45 min interview mein ~10 min requirements + diagram. Baaki code + discussion.
:::
