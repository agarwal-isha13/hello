# Prototype

<p class="lead">Creational pattern · existing object ko clone karke naya</p>

::: tip Ek line mein
Naya object **shuru se banane ke bajaye ek ready object ko clone** karo, phir thoda badlo.
:::

**Real-life:** Photocopy: ek bhara hua form photocopy karo aur sirf naam badal do – poora form dobara nahi bharna.

## Picture – UML class diagram

```mermaid
classDiagram
  class Cloneable {
    <<interface>>
    +clone() Cloneable
  }
  class Shape {
    +x number
    +y number
    +color string
    +clone() Shape
  }
  class Circle {
    +radius number
    +clone() Circle
  }
  Cloneable <|.. Shape
  Shape <|-- Circle
```

## Code (TypeScript)

```ts
interface Cloneable<T> { clone(): T; }

class Circle implements Cloneable<Circle> {
  constructor(
    public x: number,
    public y: number,
    public radius: number,
    public style: { color: string; border: number },
  ) {}

  clone(): Circle {
    // nested object ki bhi copy – deep enough for this class
    return new Circle(this.x, this.y, this.radius, { ...this.style });
  }
}

const template = new Circle(0, 0, 10, { color: "green", border: 2 });

const c1 = template.clone();
c1.x = 50;
const c2 = template.clone();
c2.style.color = "red";

console.log(template.x, template.style.color); // 0 green – original safe
console.log(c1.x, c1.style.color);             // 50 green
console.log(c2.style.color, c2 instanceof Circle); // red true
```

### Registry of prototypes

```ts
const presets = new Map<string, Circle>([
  ["dot", new Circle(0, 0, 2, { color: "black", border: 0 })],
  ["badge", new Circle(0, 0, 24, { color: "gold", border: 3 })],
]);

const badge = presets.get("badge")!.clone();
badge.x = 100;
console.log(badge.radius, badge.style.color, badge.x); // 24 gold 100
```

> JavaScript khud prototype-based hai (`Object.create(proto)`), par **Prototype pattern** ka matlab cloning hai – JS internals wale prototype se confuse mat hona.

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Object banana mehenga hai (DB/network se config) aur similar copies chahiye | Objects simple hain – `new` kaafi |
| Presets / templates se naye objects | Deep nested + circular references (clone galat ho sakta hai) |

## Real world mein kahan dikhta hai

- `structuredClone()`, spread copies
- Design tools: 'Duplicate shape' (Figma)
- Game: enemy templates clone karna

## Silly doubts (koi sawaal chhota nahi hota)

::: details JS prototype chain aur ye pattern same hain?
Naam same, kaam alag. Pattern = cloning se objects banana. JS prototype = inheritance ka mechanism.
:::

::: details Shallow clone kaafi hai?
Agar nested objects bhi badalne hain toh deep copy chahiye – warna original bhi badlega (OOP → Shallow vs deep copy page).
:::

## Interview questions

1. **Prototype pattern kab?**  
   When creating an object is costly or complex and you need many similar objects; clone a configured instance instead.

## Quick quiz

1. Prototype pattern naye object kaise banata hai?  
   **A.** new se · **B.** Clone se · **C.** Factory se · **D.** Singleton se
2. Clone mein nested style object copy na kiya toh?  
   **A.** Kuch nahi · **B.** Original aur clone same style share karenge · **C.** Error · **D.** Fast

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
