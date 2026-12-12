# Flyweight

<p class="lead">Structural pattern · lakhon objects, kam memory</p>

::: tip Ek line mein
Bahut saare similar objects ho toh unka **common (intrinsic) data share** karo, aur sirf alag (extrinsic) data har object mein rakho.
:::

**Real-life:** Library ki books: 1000 log 'Harry Potter' padh rahe hain. Har ek ke liye nayi printing nahi – book ka content ek, sirf 'kaun, kaunsa page' alag.

## Picture – UML class diagram

```mermaid
classDiagram
  class TreeType {
    +name string
    +color string
    +texture string
    +draw(x number, y number) string
  }
  class TreeFactory {
    -types Map
    +get(name, color, texture)$ TreeType
  }
  class Tree {
    +x number
    +y number
    -type TreeType
  }
  Tree --> TreeType : shares
  TreeFactory ..> TreeType : caches
```

## Code (TypeScript)

```ts
class TreeType {                                  // intrinsic, shared (heavy)
  constructor(public name: string, public color: string, public texture: string) {}
  draw(x: number, y: number) { return `${this.name}(${this.color}) at ${x},${y}`; }
}

class TreeFactory {
  private static types = new Map<string, TreeType>();
  static get(name: string, color: string, texture: string) {
    const key = `${name}|${color}|${texture}`;
    if (!this.types.has(key)) this.types.set(key, new TreeType(name, color, texture));
    return this.types.get(key)!;
  }
  static count() { return this.types.size; }
}

class Tree {                                      // extrinsic, unique (light)
  constructor(public x: number, public y: number, private type: TreeType) {}
  draw() { return this.type.draw(this.x, this.y); }
}

const forest: Tree[] = [];
for (let i = 0; i < 100000; i++) {
  const kind = i % 2 === 0 ? ["Oak", "green", "oak.png"] : ["Pine", "darkgreen", "pine.png"];
  forest.push(new Tree(i, i * 2, TreeFactory.get(kind[0], kind[1], kind[2])));
}

console.log(forest.length);        // 100000 trees
console.log(TreeFactory.count());  // 2 shared TreeType objects
console.log(forest[3].draw());     // Pine(darkgreen) at 3,6
```

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Lakhon objects jinka bada hissa same hai (game particles, map markers, text characters) | Objects kam hain – premature optimization |
| Memory real problem hai | Shared state mutable hai (sab par asar) |

## Real world mein kahan dikhta hai

- Text editors: har character ka font/style shared
- Games: bullets, trees, particles
- String interning; React element reuse
- Map apps: same icon for thousands of pins

## Silly doubts (koi sawaal chhota nahi hota)

::: details Ye caching jaisa hi hai?
Haan, ek tarah ka caching hai, par focus memory bachane par hai – shared object **immutable** hona chahiye.
:::

::: details Web dev mein kab kaam aayega?
Kam. Badi lists/canvas/maps jahan hazaron items hon. Interview mein concept poocha ja sakta hai.
:::

## Interview questions

1. **Intrinsic vs extrinsic state?**  
   Intrinsic = shared, context-independent (stored in flyweight). Extrinsic = unique per use (passed in or stored outside).

## Quick quiz

1. Flyweight ka main goal?  
   **A.** Speed · **B.** Memory kam karna by sharing · **C.** Security · **D.** Readability
2. Shared (intrinsic) data kaisa hona chahiye?  
   **A.** Mutable · **B.** Immutable · **C.** Random · **D.** Private

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
