# OOP revision & quiz

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Object"] --> B["Class (blueprint)"]
  B --> C["Constructor + new"]
  C --> D["4 Pillars"]
  D --> E["Composition & relationships"]
  E --> F["Copy / clone / immutability"]
  F --> G["SOLID → Patterns → LLD problems"]
```


## Senior Developer Perspective

**1. Kya har cheez ke liye class chahiye?** Nahi.

```js
function calculateTax(amount) {
  return amount * 0.18;
}
```

Ye simple function kaafi hai. Class banana unnecessary hai.

**2. Kya inheritance hamesha best hai?** Nahi. Deep inheritance se tight coupling hoti hai. Modern design mein **Composition over Inheritance** prefer karte hain (Part 3).

**3. Kya OOP sirf Java/C++ mein hai?** Nahi. JavaScript OOP support karti hai, par uska inheritance model **prototype-based** hai. Classes prototypes ke upar syntactic sugar hain (Part 2).

**4. LLD ke liye next kya?** SOLID, design patterns, aur TypeScript interfaces. Wahi real LLD ki foundation hai.

## Quick Revision

| Topic | One-line understanding |
|---|---|
| Paradigm | Code likhne ka approach |
| Procedural | Instructions + functions, data alag |
| OOP | Objects ke around programming |
| Object | Properties + methods |
| Class | Object ka blueprint |
| Constructor | Object initialize karta hai |
| `new` | Object banata hai, prototype link karta hai, constructor chalata hai |
| Static | Class-level members |
| Getter/Setter | Property jaisa access, andar logic |
| `#private` | Sirf usi class ke andar |
| `_protected` | Sirf convention |
| Mixin | Multiple behaviours bina multiple inheritance |
| Duck typing | Methods matter karte hain, class nahi |

## Practice Quiz

1. `class Car {}` aur `const car1 = new Car()`. `Car` aur `car1` kya hain?
   A. Car = object, car1 = class   B. Car = class, car1 = object (instance)   C. Dono functions   D. Dono classes
2. User `makePayment()` call karta hai bina jaane ki gateway kaise kaam karta hai. Ye kaunsa concept hai?
   A. Inheritance   B. Polymorphism   C. Abstraction   D. Overloading
3. Child class parent ke `#salary` field ko read kar sakti hai?
   A. Haan   B. Nahi   C. Sirf `super` se   D. Sirf getter se parent ke andar
4. Same class mein `add(a, b)` aur `add(a, b, c)` likhne par kya hota hai?
   A. Overloading kaam karti hai   B. Error   C. Doosra method pehle ko overwrite kar deta hai   D. Pehla jeet-ta hai
5. Derived constructor mein `super()` se pehle `this.x = 1` likha. Kya hoga?
   A. Chalega   B. ReferenceError   C. x undefined hoga   D. Warning
6. Ek class ko `CanFly` aur `CanSwim` dono behaviour chahiye. JS mein best option?
   A. `extends A, B`   B. Mixins ya composition   C. Not possible   D. Static methods
7. Teen alag classes jinke paas `processPayment()` hai, bina common parent ke, ek hi function mein kaam karti hain. Isse kya kehte hain?
   A. Encapsulation   B. Duck typing (polymorphism)   C. Overloading   D. Aggregation

::: details Answers (click to open)
**Answers:** 1-B · 2-C · 3-B (`#` private sirf usi class ke andar) · 4-C · 5-B · 6-B · 7-B
:::




## Silly doubts (koi sawaal chhota nahi hota)

::: details OOP kitne din mein ho jaana chahiye?
Concepts 1–2 hafte. Asli pakad LLD problems practise karne se aati hai.
:::
