# UML – class diagram basics

## UML kya hai?

**UML (Unified Modeling Language) = software design ke liye drawing ki ek common language.** LLD interview mein pehle diagram, phir code – diagram se interviewer turant samajh jaata hai ki tumhare dimaag mein kya design hai.

Real-life: Architect ka naksha. Har architect "door" ko same symbol se dikhata hai, isliye koi bhi naksha padh sakta hai.

## Ek class ka box

```mermaid
classDiagram
  class BankAccount {
    -string id
    -number balance
    +string ownerName
    #number limit
    +deposit(amount number) void
    +withdraw(amount number) boolean
    +getBalance() number
    -log(msg string) void
  }
```

Teen hisse: **naam** · **attributes (data)** · **methods (behaviour)**.

| Symbol | Matlab | TypeScript |
|---|---|---|
| `+` | public | `public` |
| `-` | private | `private` |
| `#` | protected | `protected` |
| `~` | package/internal | (rare in TS) |
| underline / `$` | static | `static` |
| *italic* / `<<abstract>>` | abstract | `abstract` |

## Interface aur abstract class

```mermaid
classDiagram
  class Notifier {
    <<interface>>
    +send(to string, msg string) void
  }
  class BaseNotifier {
    <<abstract>>
    #log(msg string) void
    +send(to string, msg string)* void
  }
  class EmailNotifier {
    +send(to string, msg string) void
  }
  Notifier <|.. BaseNotifier
  BaseNotifier <|-- EmailNotifier
```

## Same design ka code

```ts
interface Notifier {
  send(to: string, msg: string): void;
}

abstract class BaseNotifier implements Notifier {
  protected log(msg: string) { console.log(`[${this.constructor.name}] ${msg}`); }
  abstract send(to: string, msg: string): void;
}

class EmailNotifier extends BaseNotifier {
  send(to: string, msg: string) { this.log(`email to ${to}: ${msg}`); }
}

new EmailNotifier().send("isha", "hello");
// [EmailNotifier] email to isha: hello
```

## Interview mein kitna detail?

- Sirf **important** attributes aur methods. Getters/setters chhod do.
- Types likho jahan confusion ho.
- Pehle boxes + relationships, phir zaroorat ho toh details.

## Silly doubts (koi sawaal chhota nahi hota)

::: details Interview mein Mermaid ya hand-drawn?
Whiteboard/online editor mein simple boxes kaafi hain. Symbols sahi hon, sundar hone ki zaroorat nahi.
:::

::: details Har getter/setter likhna zaroori hai?
Nahi. Diagram ka kaam design samjhana hai, code ki copy nahi.
:::

::: details UML ke kitne diagram types hain?
14. LLD ke liye 3 kaafi: class, sequence, state.
:::
