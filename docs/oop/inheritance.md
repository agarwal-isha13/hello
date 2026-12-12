# Inheritance, super & mixins

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A{"Child IS-A parent? (Manager is an Employee)"} -- no --> C["Use composition"]
  A -- yes --> B{"Parent ka HAR behaviour child par sahi baithta hai?"}
  B -- no --> C
  B -- yes --> D["class Child extends Parent"]
  D --> E["constructor mein pehle super()"]
```


**Inheritance = Ek class doosri class ki properties aur methods reuse kar sakti hai (IS-A relationship).**

```js
class Employee {
  constructor(name, email) {
    this.name = name;
    this.email = email;
  }

  login()  { return `${this.name} logged in`; }
  logout() { return `${this.name} logged out`; }
}

class Manager extends Employee {
  approveLeave() {
    return "Leave approved";
  }
}

const manager = new Manager("Isha", "isha@gmail.com");
console.log(manager.login());        // Isha logged in   (inherited)
console.log(manager.approveLeave()); // Leave approved   (own)
```

- `Employee` = parent / base class.
- `Manager extends Employee` = child / derived class.
- `login()` Manager mein nahi likha, phir bhi chala – inherited hai.

### `super` keyword

```js
class Manager extends Employee {
  constructor(name, email, department) {
    super(name, email);           // parent constructor call
    this.department = department; // child ki extra property
  }
}

const m = new Manager("Isha", "isha@gmail.com", "Engineering");
console.log(m);
// Manager { name: 'Isha', email: 'isha@gmail.com', department: 'Engineering' }
```

> **Interview point:** Derived class ke constructor mein `this` use karne se **pehle** `super()` call karna compulsory hai, warna `ReferenceError`.

### Method Overriding

Child class parent ka method apne tareeke se dobara likhe:

```js
class Employee {
  work() { return "Employee is working"; }
}

class Manager extends Employee {
  work() {
    return super.work() + " and managing the team"; // parent ka bhi use
  }
}

console.log(new Manager().work());
// Employee is working and managing the team
```

### Types of Inheritance

| Type | Meaning | JS classes mein? |
|---|---|---|
| Single | One parent, one child | Yes |
| Multilevel | Grandparent → Parent → Child | Yes |
| Hierarchical | One parent, multiple children | Yes |
| Multiple | One child, multiple parents | **No** (use mixins/composition) |
| Hybrid | Mix of above | Partially |

```js
// Multilevel
class Animal { eat()  { return "Eating"; } }
class Dog extends Animal { bark() { return "Barking"; } }
class Puppy extends Dog  { play() { return "Playing"; } }

const puppy = new Puppy();
console.log(puppy.eat(), puppy.bark(), puppy.play()); // Eating Barking Playing
```

### Mixins – multiple behaviours without multiple inheritance

JavaScript class sirf **ek** class extend kar sakti hai. Agar ek class ko "fly" aur "swim" dono chahiye toh **mixin** use karte hain: ek function jo class leta hai aur extended class return karta hai.

```js
const CanFly = Base => class extends Base {
  fly() { return `${this.name} is flying`; }
};

const CanSwim = Base => class extends Base {
  swim() { return `${this.name} is swimming`; }
};

class Animal {
  constructor(name) { this.name = name; }
}

class Duck extends CanSwim(CanFly(Animal)) {}

const duck = new Duck("Donald");
console.log(duck.fly());   // Donald is flying
console.log(duck.swim());  // Donald is swimming
console.log(duck instanceof Animal); // true
```

Simple object mixin (`Object.assign` se prototype par methods copy):

```js
const Serializable = {
  toJSON() { return JSON.stringify({ ...this }); }
};

class User { constructor(name) { this.name = name; } }
Object.assign(User.prototype, Serializable);

console.log(new User("Isha").toJSON()); // {"name":"Isha"}
```

> **Senior insight:** Mixins useful hain, par zyada mixins se "ye method aaya kahan se?" confusion hota hai. Mostly **composition** (Part 3) cleaner option hai.

**Interview questions – Inheritance**

- **Q: What is inheritance?** A child class reuses and extends a parent's properties and methods.
- **Q: Purpose of `extends`?** Sets up inheritance (prototype link) between classes.
- **Q: What does `super()` do?** Calls the parent constructor. `super.method()` calls a parent method.
- **Q: Method overriding?** Child provides its own implementation of an inherited method.
- **Q: Multiple inheritance in JS?** Not with classes. Use mixins or composition.


## Silly doubts (koi sawaal chhota nahi hota)

::: details super() bhool gaye toh?
Child constructor mein this use karte hi ReferenceError aayega.
:::

::: details Child constructor na likhun toh?
Theek hai. JS automatically parent ka constructor saare arguments ke saath call kar deta hai.
:::

::: details Kitne levels ka inheritance theek hai?
Usually 1–2. Zyada levels = tight coupling. Uske baad composition socho.
:::

::: details Mixin aur multiple inheritance mein fark?
JS multiple inheritance support nahi karta. Mixin ek trick hai jo ek chain mein ek ke upar ek class jodta hai.
:::

::: details Static methods bhi inherit hote hain?
Haan. Manager.someStatic() bhi kaam karega agar Employee mein static hai.
:::
