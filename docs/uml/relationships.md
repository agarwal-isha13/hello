# Relationship arrows cheat sheet

## Saare arrows ek diagram mein

```mermaid
classDiagram
  Animal <|-- Dog : inheritance
  Flyable <|.. Bird : realization
  House *-- Room : composition
  Department o-- Employee : aggregation
  Teacher --> Student : association
  OrderService ..> Logger : dependency
  class Flyable {
    <<interface>>
  }
```

| Relationship | Arrow | Matlab | Code mein |
|---|---|---|---|
| **Inheritance** | `<|--` khaali triangle, solid line | IS-A | `class Dog extends Animal` |
| **Realization** | `<|..` khaali triangle, dashed | implements | `class Bird implements Flyable` |
| **Composition** | `*--` bhara diamond | owns, part dies with whole | `this.rooms = [new Room()]` |
| **Aggregation** | `o--` khaali diamond | has, part lives alone | `constructor(employees: Employee[])` |
| **Association** | `-->` solid arrow | knows / uses long-term | `private teacher: Teacher` (field) |
| **Dependency** | `..>` dashed arrow | uses temporarily | method parameter / local `new` |

> **Diamond hamesha owner (whole) ki taraf** hota hai. Triangle hamesha **parent** ki taraf.

## Multiplicity (kitne)

```mermaid
classDiagram
  ParkingLot "1" *-- "1..*" Floor
  Floor "1" *-- "0..*" Spot
  Spot "1" --> "0..1" Vehicle
```

| Notation | Matlab |
|---|---|
| `1` | exactly one |
| `0..1` | zero ya one (optional) |
| `*` / `0..*` | zero ya zyada |
| `1..*` | kam se kam ek |

Padho: "Ek ParkingLot mein ek ya zyada Floors. Ek Floor mein zero ya zyada Spots. Ek Spot mein zero ya ek Vehicle."

## Association vs dependency – sabse confusing pair

```ts
class Logger { log(m: string) { console.log(m); } }
class Teacher { constructor(public name: string) {} }

class Student {
  constructor(private teacher: Teacher) {}     // association: field mein rakha (long-term)

  report(logger: Logger) {                     // dependency: sirf is method mein use
    logger.log(`Student of ${this.teacher.name}`);
  }
}

new Student(new Teacher("Rahul")).report(new Logger()); // Student of Rahul
```

## Silly doubts (koi sawaal chhota nahi hota)

::: details Aggregation aur association mein diagram par kaise decide karun?
Whole–part relationship hai (Department has Employees)? Aggregation. Sirf jaan-pehchaan hai (Teacher–Student)? Association. Confuse ho toh association bana do aur bol ke explain karo.
:::

::: details Arrow ki direction kaise yaad rakhun?
Arrow us taraf jo **jaana jaata hai** / jis par depend hai. Dog Animal ko jaanta hai → triangle Animal par.
:::

::: details Dependency arrow har jagah lagana padega?
Nahi, sirf important ones. Warna diagram jaal ban jaata hai.
:::

## Quick quiz

1. Bhara (filled) diamond kya dikhata hai?  
   **A.** Aggregation · **B.** Composition · **C.** Inheritance · **D.** Dependency
2. `implements` ke liye arrow?  
   **A.** Solid line + triangle · **B.** Dashed line + triangle · **C.** Diamond · **D.** Dashed arrow
3. '1..*' ka matlab?  
   **A.** Exactly one · **B.** Zero or more · **C.** At least one · **D.** Optional

::: details Answers (click to open)
1 → **B**  
2 → **B**  
3 → **C**
:::
