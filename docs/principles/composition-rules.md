# Composition over inheritance – rules of thumb

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Reuse chahiye"] --> B{"Sacha IS-A, aur parent stable hai?"}
  B -- no --> C["Composition"]
  B -- yes --> D{"Child ko parent ka har behaviour chahiye? (LSP)"}
  D -- no --> C
  D -- yes --> E{"Hierarchy 2 levels se zyada?"}
  E -- yes --> C
  E -- no --> F["Inheritance OK"]
```

## 7 rules of thumb

1. **Default composition.** Inheritance tab hi jab sacha IS-A ho.
2. **Max 2 levels** inheritance. Usse zyada = fragile.
3. **Abstract base classes ko chhota rakho** – template method / common helpers ke liye.
4. **Interface se type, composition se behaviour.** `implements Notifier`, andar `private retry: RetryPolicy`.
5. **Parts inject karo** (DI), taaki runtime par swap ho sakein.
6. **"Kya ye kal badlega?"** – jo badalega use alag object banao (Strategy).
7. **LSP test pass karo** – child parent ki jagah chale, warna inheritance galat hai.

## Example – game characters

```ts
// ❌ Inheritance explosion
// class Warrior {}  class FlyingWarrior extends Warrior {}
// class FlyingFireWarrior extends FlyingWarrior {}  class SwimmingFireWarrior ... ?!

// ✅ Composition
interface MoveAbility { move(name: string): string; }
interface AttackAbility { attack(name: string): string; }

const walk: MoveAbility = { move: n => `${n} walks` };
const fly: MoveAbility = { move: n => `${n} flies` };
const sword: AttackAbility = { attack: n => `${n} swings a sword` };
const fire: AttackAbility = { attack: n => `${n} breathes fire` };

class Character {
  constructor(
    private name: string,
    private mover: MoveAbility,
    private attacker: AttackAbility,
  ) {}
  turn() { return `${this.mover.move(this.name)}, ${this.attacker.attack(this.name)}`; }
  learnToFly() { this.mover = fly; }          // runtime swap!
}

const knight = new Character("Knight", walk, sword);
const dragon = new Character("Dragon", fly, fire);
console.log(knight.turn());   // Knight walks, Knight swings a sword
console.log(dragon.turn());   // Dragon flies, Dragon breathes fire
knight.learnToFly();
console.log(knight.turn());   // Knight flies, Knight swings a sword
```

2 move × 2 attack = 4 combinations, sirf 4 chhote objects se. Inheritance se 4 classes, aur har naye ability par double.

## Silly doubts (koi sawaal chhota nahi hota)

::: details Framework (React/Nest) kya use karte hain?
React: pure composition. NestJS: DI + composition, inheritance kam. Modern code ka trend yahi hai.
:::

::: details Interview mein inheritance bilkul na dikhaun?
Dikhao jahan sahi ho (Vehicle → Car/Bike for parking). Bas reason bolo, aur kahan composition lagaya wo bhi.
:::
