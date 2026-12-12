# Mediator

<p class="lead">Behavioral pattern · sab ek beech wale se baat karein</p>

::: tip Ek line mein
Kai objects ek doosre se seedha baat karne ke bajaye ek **mediator** ke through baat karein – taaki unke beech ka jaal (coupling) khatam ho.
:::

**Real-life:** Airport control tower. Planes ek doosre se seedha baat nahi karte – sab tower se. Tower decide karta hai kaun land karega.

## Picture – UML class diagram

```mermaid
classDiagram
  class ChatRoom {
    -users Map
    +join(u User) void
    +send(from string, to string, msg string) void
  }
  class User {
    +name string
    -room ChatRoom
    +send(to string, msg string) void
    +receive(from string, msg string) void
  }
  User --> ChatRoom : talks via
  ChatRoom o-- User
```

## Flow – runtime par kya hota hai

```mermaid
flowchart TD
  A["Isha"] --> M["ChatRoom (mediator)"]
  B["Riya"] --> M
  C["Aman"] --> M
  M --> A
  M --> B
  M --> C
```

## Code (TypeScript)

```ts
class ChatRoom {
  private users = new Map<string, User>();
  private banned = new Set<string>(["spammer"]);

  join(u: User) { this.users.set(u.name, u); }

  send(from: string, to: string, msg: string) {
    if (this.banned.has(from)) return console.log(`(blocked message from ${from})`);
    const target = this.users.get(to);
    if (!target) return console.log(`(${to} is not in the room)`);
    target.receive(from, msg);
  }

  broadcast(from: string, msg: string) {
    this.users.forEach(u => u.name !== from && u.receive(from, msg));
  }
}

class User {
  constructor(public name: string, private room: ChatRoom) { room.join(this); }
  send(to: string, msg: string) { this.room.send(this.name, to, msg); }
  shout(msg: string) { this.room.broadcast(this.name, msg); }
  receive(from: string, msg: string) { console.log(`[${this.name}] ${from}: ${msg}`); }
}

const room = new ChatRoom();
const isha = new User("Isha", room);
const riya = new User("Riya", room);
new User("Aman", room);
new User("spammer", room).send("Isha", "buy now!!!"); // (blocked message from spammer)

isha.send("Riya", "LLD padhein?");   // [Riya] Isha: LLD padhein?
riya.send("Kabir", "hi");            // (Kabir is not in the room)
isha.shout("Standup in 5 min");
// [Riya] Isha: Standup in 5 min
// [Aman] Isha: Standup in 5 min
// [spammer] Isha: Standup in 5 min
```

Users ek doosre ko jaante hi nahi – rules (ban, routing) ek jagah mediator mein.

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Bahut saare objects aapas mein complex tareeke se baat karte hain (many-to-many) | Mediator khud God object ban jaaye |
| Rules ek jagah chahiye (UI form fields ka interaction) | Sirf 2 objects – seedha baat theek hai |

## Real world mein kahan dikhta hai

- Chat rooms, multiplayer game servers
- Air traffic control (classic example)
- Form: 'country' badla → 'state' list reset, 'zip' validate – form controller mediator
- Redux store / event bus ek tarah ka mediator

## Silly doubts (koi sawaal chhota nahi hota)

::: details Mediator aur Observer?
Observer: ek se kai (broadcast). Mediator: kai se kai, aur beech wala logic/rules rakhta hai.
:::

::: details Mediator aur Facade?
Facade ek-taraf simplify karta hai (client → subsystem). Mediator objects ke **beech** ka communication sambhalta hai, aur wo objects mediator ko jaante hain.
:::

## Interview questions

1. **Mediator kyun?**  
   Reduces many-to-many dependencies among components by centralising their communication in one object.

## Quick quiz

1. Mediator kaunsi problem solve karta hai?  
   **A.** Memory · **B.** Objects ke beech many-to-many coupling · **C.** Cloning · **D.** Iteration
2. Mediator ka risk?  
   **A.** Bahut chhota · **B.** God object · **C.** Slow · **D.** Unsafe

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
