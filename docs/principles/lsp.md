# L – Liskov Substitution

## Meaning

**Jahan parent class use ho rahi hai, wahan child class rakh do – program bina toote waise hi chalna chahiye.**

Real-life: Tumne "koi bhi charger" maanga. Koi aisa charger de jo laga ke phone garam kar de – wo naam ka charger hai, kaam ka nahi. Child ne parent ka **wada** toda.

## Flowchart – substitution test

<div class="diagram vertical">
<div class="bx">Code parent type use karta hai<br><small>function fly(bird: Bird)</small></div>
<div class="down">▼</div>
<div class="bx">Parent ki jagah child object do<br><small>fly(new Penguin())</small></div>
<div class="down">▼</div>
<div class="bx q">Sab waise hi kaam karta hai?<br><small>koi error, ajeeb result ya "if child type" check nahi?</small></div>
<div class="split"><div><b>Haan</b> ▼<div class="bx good">LSP follow ✓</div></div><div><b>Nahi</b> ▼<div class="bx bad">LSP violation ✗<br><small>hierarchy galat hai</small></div></div></div>
</div>

## Bad code – Penguin

```ts
class Bird {
  fly(): string { return "Flying high"; }
}

class Sparrow extends Bird {}

class Penguin extends Bird {
  fly(): string {
    throw new Error("Penguins can't fly!"); // parent ka wada toota
  }
}

function startMigration(birds: Bird[]) {
  birds.forEach(b => console.log(b.fly()));
}

startMigration([new Sparrow(), new Penguin()]); // 💥 crash on Penguin
```

## Good code – sahi hierarchy

```ts
interface Bird {
  eat(): string;
}

interface FlyingBird extends Bird {
  fly(): string;
}

class Sparrow implements FlyingBird {
  eat() { return "Sparrow eats seeds"; }
  fly() { return "Sparrow flies"; }
}

class Penguin implements Bird {
  eat() { return "Penguin eats fish"; }
  swim() { return "Penguin swims"; }
}

function startMigration(birds: FlyingBird[]) {
  birds.forEach(b => console.log(b.fly()));
}

startMigration([new Sparrow()]);
// startMigration([new Penguin()]); // ❌ TypeScript compile error – bug pakda gaya
```

Ab Penguin se `fly()` ka wada hi nahi kiya gaya. TypeScript galat use ko compile time par rok deta hai.

## Classic interview example – Rectangle aur Square

```ts
class Rectangle {
  constructor(protected width: number, protected height: number) {}
  setWidth(w: number) { this.width = w; }
  setHeight(h: number) { this.height = h; }
  area() { return this.width * this.height; }
}

class Square extends Rectangle {
  setWidth(w: number) { this.width = w; this.height = w; }
  setHeight(h: number) { this.width = h; this.height = h; }
}

function resize(r: Rectangle) {
  r.setWidth(5);
  r.setHeight(4);
  console.log(r.area()); // Rectangle ke liye expected: 20
}

resize(new Rectangle(1, 1)); // 20 ✓
resize(new Square(1, 1));    // 16 ✗ – caller ki expectation tooti
```

Maths mein square ek rectangle hai, par **code mein** Square, Rectangle ka behaviour (width aur height alag-alag set karna) nibha nahi sakta. Fix: dono ko ek common `Shape` interface (`area()`) do, inheritance mat karo.

## LSP ke rules (child kya nahi kar sakta)

| Child ko ye NAHI karna chahiye | Example |
|---|---|
| Naya error throw karna jo parent nahi karta | `Penguin.fly()` throws |
| Input par zyada strict rule lagana | Parent koi bhi amount leta hai, child sirf 1000 se kam |
| Kam ya alag type return karna | Parent number deta hai, child `null` |
| Parent ki guarantee todna | Rectangle mein width aur height independent the |

> **Signal:** Code mein `if (bird instanceof Penguin) ...` jaisa check dikhe – LSP toot raha hai.


## Silly doubts (koi sawaal chhota nahi hota)

::: details Square, Rectangle ka subclass kyun nahi ho sakta jab maths mein hai?
Code mein class ka matlab uska behaviour hai. Rectangle width aur height alag set karne deta hai; Square ye wada nahi nibha sakta.
:::

::: details Child naya method add kare toh LSP tootega?
Nahi. Naya method add karna theek hai. Parent ke existing wade todna galat hai.
:::

::: details LSP violation ka sabse aasaan signal?
Code mein 'if (x instanceof Child)' ya child method mein 'throw new Error("Not supported")'.
:::
