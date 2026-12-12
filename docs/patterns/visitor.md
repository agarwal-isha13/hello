# Visitor

<p class="lead">Behavioral pattern · classes badle bina naye operations jodo</p>

::: tip Ek line mein
Object structure (classes) **stable** hai par uspar **naye operations** baar-baar jodne hain – operations ko alag 'visitor' class mein rakho.
:::

**Real-life:** Income tax officer (visitor) alag-alag businesses (shop, factory, freelancer) visit karta hai – har ek ke liye alag calculation. Businesses ko tax rules nahi likhne padte.

## Picture – UML class diagram

```mermaid
classDiagram
  class Shape {
    <<interface>>
    +accept(v ShapeVisitor) number
  }
  class Circle
  class Rect
  class ShapeVisitor {
    <<interface>>
    +visitCircle(c Circle) number
    +visitRect(r Rect) number
  }
  class AreaVisitor
  class PerimeterVisitor
  Shape <|.. Circle
  Shape <|.. Rect
  ShapeVisitor <|.. AreaVisitor
  ShapeVisitor <|.. PerimeterVisitor
```

## Code (TypeScript)

```ts
interface ShapeVisitor<R> {
  visitCircle(c: Circle): R;
  visitRect(r: Rect): R;
}

interface Shape {
  accept<R>(v: ShapeVisitor<R>): R;
}

class Circle implements Shape {
  constructor(public r: number) {}
  accept<R>(v: ShapeVisitor<R>) { return v.visitCircle(this); }   // double dispatch
}
class Rect implements Shape {
  constructor(public w: number, public h: number) {}
  accept<R>(v: ShapeVisitor<R>) { return v.visitRect(this); }
}

// Naye operations – Shape classes ko touch kiye bina
class AreaVisitor implements ShapeVisitor<number> {
  visitCircle(c: Circle) { return +(Math.PI * c.r ** 2).toFixed(2); }
  visitRect(r: Rect) { return r.w * r.h; }
}
class SvgVisitor implements ShapeVisitor<string> {
  visitCircle(c: Circle) { return `<circle r="${c.r}"/>`; }
  visitRect(r: Rect) { return `<rect width="${r.w}" height="${r.h}"/>`; }
}

const shapes: Shape[] = [new Circle(1), new Rect(2, 3)];
console.log(shapes.map(s => s.accept(new AreaVisitor())));  // [ 3.14, 6 ]
console.log(shapes.map(s => s.accept(new SvgVisitor())));
// [ '<circle r="1"/>', '<rect width="2" height="3"/>' ]
```

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Classes kam badalti hain, operations zyada (export, validate, render) | Naye element types baar-baar aate hain (har visitor badlega) |
| AST / compiler / document tree par alag-alag passes | Simple polymorphism (`shape.area()`) kaafi hai |

## Real world mein kahan dikhta hai

- Babel / ESLint / TypeScript compiler AST visitors
- Document export (PDF, HTML) from one model
- Tax / pricing rules across item types

## Silly doubts (koi sawaal chhota nahi hota)

::: details Double dispatch kya hai?
Kaunsa code chalega ye do cheezon par depend: shape ka type (accept) aur visitor ka type (visitX). Do baar dispatch.
:::

::: details Ye itna complex kyun lagta hai?
Kyunki hai! Web dev mein kam use hota hai. ESLint plugins likhte waqt dikhta hai. Interview ke liye idea samajh lo.
:::

## Interview questions

1. **Visitor ka trade-off?**  
   Easy to add new operations, hard to add new element types (every visitor must change).

## Quick quiz

1. Visitor kab useful?  
   **A.** Naye classes baar-baar · **B.** Naye operations baar-baar, classes stable · **C.** Ek instance · **D.** Undo
2. ESLint rules kis pattern par chalte hain?  
   **A.** Visitor · **B.** Singleton · **C.** Builder · **D.** Bridge

::: details Answers (click to open)
1 → **B**  
2 → **A**
:::
