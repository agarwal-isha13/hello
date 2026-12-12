# Cheat sheet – sab kuch ek page par

<p class="lead">Interview se ek din pehle ye page print karke padho.</p>

## JavaScript internals

| Topic | Yaad rakho |
|---|---|
| Closure | Function + uske bahar ke variables (backpack). Stale closure = purani value |
| Event loop | Sync → **saare** microtasks (Promise, await) → **ek** macrotask (setTimeout) |
| Prototype chain | Own → prototype → … → `Object.prototype` → `null` → `undefined` |
| `this` | Arrow? outer · `new`? new object · call/apply/bind? given · `obj.m()`? obj · else undefined |
| call / apply / bind | Comma args / Array args / returns new function |
| Class | Sugar over prototypes; methods on `Class.prototype` |

## OOP

| Concept | One line | Example |
|---|---|---|
| Encapsulation | Data lock + controlled access | `#balance`, `withdraw()` |
| Abstraction | Hide how, show what | `makeCoffee()` |
| Inheritance | IS-A reuse | `Manager extends Employee` |
| Polymorphism | Same call, different behaviour | `payment.pay()` |
| Composition | HAS-A, swap parts | `new Car(new ElectricEngine())` |
| Association / Aggregation / Composition | uses / has (lives alone) / owns (dies with) | Teacher–Student / Dept–Employee / House–Room |
| Shallow vs deep copy | `{...a}` shares nested / `structuredClone(a)` copies all | |
| Immutability | `const` ≠ freeze; freeze is shallow | `{ ...user, age: 25 }` |

## TypeScript for LLD

| Need | Use |
|---|---|
| Contract | `interface` |
| Contract + shared code | `abstract class` |
| Fixed set of values | union literal / `as const` / enum |
| Reusable container | generics `Repository<T extends { id: number }>` |
| Hide | `private` (TS) / `#x` (runtime) · child access: `protected` |
| DTOs | `Partial`, `Pick`, `Omit`, `Record` |
| Unknown input | `unknown` + narrowing, never `any` |

## SOLID + principles

| Rule | Smell | Fix |
|---|---|---|
| **S**RP | Class does X *and* Y | Split |
| **O**CP | `switch(type)` grows | Interface + new class |
| **L**SP | Child throws / `instanceof` checks | Fix hierarchy |
| **I**SP | Empty / "not supported" methods | Smaller interfaces |
| **D**IP | `new MySQL()` inside logic | Inject interface |
| DRY / KISS / YAGNI | Repeated rule / over-engineering / "maybe later" code | One home / simplest / build when needed |
| Low coupling, high cohesion | One change → many files | Interfaces, focused classes |
| Law of Demeter | `a.b().c().d()` | Tell, don't ask |

## Patterns (⭐ = must know)

| Problem | Pattern |
|---|---|
| Swap algorithm | ⭐ Strategy |
| Notify many | ⭐ Observer |
| Create without naming class | ⭐ Factory |
| One instance | ⭐ Singleton (prefer DI) |
| Add features by wrapping | ⭐ Decorator |
| Fit wrong interface | ⭐ Adapter |
| Many optional params | ⭐ Builder |
| Behaviour depends on state | ⭐ State |
| Undo / queue actions | ⭐ Command |
| Simple front for complex system | Facade |
| Control access (cache, lazy, auth) | Proxy |
| Tree, treat leaf & group same | Composite |
| Request through handlers | Chain of Responsibility |
| Fixed steps, custom parts | Template Method |

## LLD interview – 6 steps (45 min)

1. Clarify requirements (5) · 2. Entities (5) · 3. Class diagram + interfaces (5–8) · 4. Core flows (3) · 5. Code core (15–20) · 6. Extensions & trade-offs (5)

**Always mention:** state machine for status fields · strategy for changing rules · concurrency (lock / atomic / DB constraint) · idempotency for payments · how to test (DI + fakes).

## Concurrency (JS)

| Problem | Fix |
|---|---|
| Race between `await`s | Claim before await / async mutex |
| Multi-server double booking | DB unique constraint, row lock, Redis `SET NX` |
| Duplicate request | Idempotency key |
| Lost update | Transaction / optimistic locking (version) |

## UML arrows

| Arrow | Meaning |
|---|---|
| `<|--` solid + empty triangle | inheritance |
| `<|..` dashed + empty triangle | implements |
| `*--` filled diamond | composition (owns) |
| `o--` empty diamond | aggregation (has) |
| `-->` | association |
| `..>` | dependency (uses temporarily) |

## Frontend LLD

Requirements (+ a11y, perf) → props API → minimal state (derive the rest) → core logic in plain TS → React wrapper → a11y checklist → performance (debounce, abort stale, memo, virtualize).
