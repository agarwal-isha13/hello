# LLD problems – overview

## Difficulty ladder

```mermaid
flowchart LR
  E["Easy: model + 1 pattern"] --> M["Medium: states + strategies + edge cases"]
  M --> H["Hard: concurrency, data structures, multiple flows"]
```

## Kaise practise karein

1. Problem ka sirf **summary + requirements** padho.
2. **45 min timer**: 10 min requirements + diagram, 25 min code, 10 min extensions bolna.
3. Apna solution page ke solution se milao – **entities, patterns, edge cases** compare karo.
4. "Follow-up questions" khud answer karke phir kholo.
5. 1 hafte baad **bina dekhe** dobara karo.

Har problem page par: requirements · clarifying questions · entities · class diagram · flow/state diagram · **poora runnable TypeScript** · walkthrough · patterns used · extensions · follow-ups.

## Easy

| Problem | Patterns |
|---|---|
| [Parking Lot](./parking-lot) | Strategy, Factory, Composition |
| [LRU Cache](./lru-cache) | HashMap + Doubly Linked List, Generics |
| [Tic-Tac-Toe](./tic-tac-toe) | State, Strategy (win check), Encapsulation |
| [Vending Machine](./vending-machine) | State pattern, Inventory |
| [Logging Framework](./logger) | Singleton, Chain of Responsibility, Strategy, Observer |

## Medium

| Problem | Patterns |
|---|---|
| [Elevator System](./elevator) | State, Strategy (scheduler), Observer |
| [Splitwise (Expense Sharing)](./splitwise) | Strategy (split types), Factory, Graph simplification |
| [Library Management](./library) | Repository, Strategy (fine), Observer (reservation) |
| [Movie Ticket Booking (BookMyShow)](./bookmyshow) | Seat locking (concurrency), State, Strategy (pricing) |
| [ATM](./atm) | State, Chain of Responsibility (cash dispense), Strategy |
| [Rate Limiter](./rate-limiter) | Strategy (algorithms), Factory, Decorator/Middleware |
| [Notification System](./notification-system) | Strategy/Factory (channels), Observer, Template, Retry (Decorator) |

## Hard

| Problem | Patterns |
|---|---|
| [Chess](./chess) | Polymorphism (pieces), Strategy (move rules), Command (moves/undo) |
| [Ride Sharing (Uber)](./ride-sharing) | Strategy (matching, pricing), State (ride), Observer |
| [Food Delivery (Swiggy/Zomato)](./food-delivery) | State (order), Strategy (assignment, pricing), Observer, Facade |
| [Stock Exchange Order Book](./order-book) | Priority queues, Strategy (order types), Observer (trades) |
| [In-memory File System](./file-system) | Composite, Iterator, Path parsing |
| [Pub-Sub / Message Queue (mini Kafka)](./pub-sub) | Observer, Consumer groups, Offsets, Retry/DLQ |

## Silly doubts (koi sawaal chhota nahi hota)

::: details Kaunse problems sabse zyada poochhe jaate hain?
Parking Lot, LRU Cache, Elevator, Splitwise, BookMyShow, Rate Limiter – ye 6 pakke karo.
:::

::: details Code poora yaad karna hai?
Nahi. Design decisions yaad rakho (kaunsi class, kaunsa pattern, kyun). Code har baar khud likho.
:::

::: details Java/C++ mein poochein toh?
Same design, sirf syntax. Interfaces, enums, access modifiers sab wahan bhi hain.
:::
