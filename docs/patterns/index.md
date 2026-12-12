# Design patterns – overview

## Kaunsi category? – flowchart

```mermaid
flowchart TD
  A["Problem kis baare mein hai?"] --> B{"Object banana?"}
  B -- yes --> C["Creational: Singleton, Factory, Abstract Factory, Builder, Prototype"]
  B -- no --> D{"Objects ko jodna / wrap karna?"}
  D -- yes --> E["Structural: Adapter, Decorator, Facade, Proxy, Composite, Bridge, Flyweight"]
  D -- no --> F["Behavioral: objects kaise baat karein / kaam baantein"]
```

## Design pattern kya hai?

**Baar-baar aane wali design problem ka tested, naam wala solution.** Code copy karne ki cheez nahi – ek idea/recipe hai.

1994 mein "Gang of Four" (GoF) ki book ne 23 patterns diye, teen groups mein:

| Group | Sawaal | Patterns |
|---|---|---|
| **Creational** | Object kaise banein? | 5 |
| **Structural** | Objects kaise jude? | 7 |
| **Behavioral** | Objects kaise baat karein / kaam baantein? | 11 |

## Interview mein sabse zyada poochhe jaane wale (pehle ye padho)

⭐ Strategy · Observer · Factory · Singleton · Decorator · Adapter · Builder · State · Command

## Creational

| Pattern | Ek line |
|---|---|
| [Singleton](./singleton) | poori app mein sirf ek object |
| [Factory Method](./factory-method) | object banane ka kaam ek jagah |
| [Abstract Factory](./abstract-factory) | related objects ki poori family |
| [Builder](./builder) | complex object step by step |
| [Prototype](./prototype) | existing object ko clone karke naya |

## Structural

| Pattern | Ek line |
|---|---|
| [Adapter](./adapter) | galat shape wale ko sahi shape mein fit karo |
| [Decorator](./decorator) | object par layers chadha ke features jodo |
| [Facade](./facade) | complex system ka ek simple darwaza |
| [Proxy](./proxy) | asli object ke aage ek guard |
| [Composite](./composite) | tree – ek aur group ko ek jaisa treat karo |
| [Bridge](./bridge) | do dimensions ko alag-alag badlo |
| [Flyweight](./flyweight) | lakhon objects, kam memory |

## Behavioral

| Pattern | Ek line |
|---|---|
| [Strategy](./strategy) | algorithm ko runtime par badlo |
| [Observer](./observer) | ek change, sabko khabar |
| [State](./state) | state badle toh behaviour badle |
| [Command](./command) | request ko object bana do |
| [Chain of Responsibility](./chain-of-responsibility) | request ko handlers ki line se guzaaro |
| [Template Method](./template-method) | fixed steps, kuch steps customizable |
| [Iterator](./iterator) | collection par ek-ek karke chalo |
| [Mediator](./mediator) | sab ek beech wale se baat karein |
| [Memento](./memento) | state ka snapshot – baad mein restore |
| [Visitor](./visitor) | classes badle bina naye operations jodo |
| [Interpreter](./interpreter) | chhoti language ke rules ko classes bana do |

## Smell → pattern cheat sheet

| Code mein ye dikhe | Try karo |
|---|---|
| Type par lamba if/switch, naya type = function badlo | **Strategy** / **Factory** |
| Har method mein `switch (state)` | **State** |
| "Jab X ho tab A, B, C ko batao" | **Observer** |
| Third-party API ka shape alag | **Adapter** |
| Features ke combinations ki subclass explosion | **Decorator** / **Bridge** |
| Constructor mein 8 parameters | **Builder** |
| Undo/redo, queue, audit log | **Command** (+ **Memento**) |
| Request ko kai checks se guzaarna | **Chain of Responsibility** |
| Complex subsystem, client confuse | **Facade** |
| Cache / lazy load / permission before real call | **Proxy** |
| Tree (folders, menus) | **Composite** |

## Har pattern page par

Ek line · real-life example · **UML class diagram** · flow · pattern ke bina problem · TypeScript code with output · kab use / kab nahi · real world mein kahan · silly doubts · interview Qs · quiz.

## Silly doubts (koi sawaal chhota nahi hota)

::: details Saare 23 yaad karne padenge?
Nahi. ⭐ wale 9 achhe se (code likh sako). Baaki ka naam, ek line aur ek example kaafi.
:::

::: details Pattern zabardasti lagana chahiye?
Bilkul nahi. Pehle problem, phir pattern. Bina zaroorat pattern = over-engineering (YAGNI).
:::

::: details Patterns sirf OOP ke liye hain?
Mostly OOP language mein likhe gaye, par JS mein kai patterns functions se bhi bante hain (Strategy = function pass karo, Decorator = higher-order function).
:::
