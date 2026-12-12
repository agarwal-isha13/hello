# Composition vs inheritance

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A{"Kya A, B ka ek type hai? (IS-A)"} -- no --> C["Composition: A has a B"]
  A -- yes --> B{"B ka har method A par sahi?"}
  B -- no --> C
  B -- yes --> D{"Future mein parts badalne padenge?"}
  D -- yes --> C
  D -- no --> E["Inheritance theek hai"]
```


## Inheritance kya hai?

Parent ke paas `name`, `age`, `eat()`, `sleep()` hain. Children ko ye mil jaate hain. Programming mein bhi:

**Inheritance = ek class doosri class ki properties aur methods receive karti hai (IS-A).**

```js
class Animal {
  constructor(name) {
    this.name = name;
  }
  eat() {
    console.log(`${this.name} is eating`);
  }
}

class Dog extends Animal {
  bark() {
    console.log("Dog is barking");
  }
}

const dog1 = new Dog("Tommy");
dog1.eat();  // Tommy is eating
dog1.bark(); // Dog is barking
```

**Step by step:**

1. `Animal` parent class hai, `name` property ke saath.
2. `class Dog extends Animal` – Dog, Animal ko inherit kar raha hai.
3. `new Dog("Tommy")` – Dog ka object bana (constructor Animal ka chala).
4. `dog1.eat()` – `eat()` Dog mein nahi hai, phir bhi chala kyunki parent se inherited hai.

## Composition kya hai?

Car banani hai. Car ko engine, music system, AC, wheels chahiye. Car **Engine nahi hai** – Car ke **paas** engine hai.

**Composition = ek class doosri classes ke objects ko apne andar use karke functionality banati hai (HAS-A).**

```js
class Engine {
  start() {
    console.log("Engine started");
  }
}

class MusicSystem {
  playMusic() {
    console.log("Music is playing");
  }
}

class Car {
  constructor() {
    this.engine = new Engine();
    this.music = new MusicSystem();
  }

  drive() {
    this.engine.start();
    this.music.playMusic();
  }
}

const car = new Car();
car.drive();
// Engine started
// Music is playing
```

**Kya hua:**

- `Engine` aur `MusicSystem` alag classes hain.
- `this.engine = new Engine()` – Car ke paas Engine ka object hai.
- `drive()` un objects ke methods ko use karta hai (isko **delegation** kehte hain).

## Inheritance vs Composition

| Inheritance | Composition |
|---|---|
| IS-A relationship | HAS-A relationship |
| `extends` use hota hai | Objects ko combine karte hain |
| Parent-child structure | Alag objects saath kaam karte hain |
| Dog **is an** Animal | Car **has an** Engine |
| Compile-time fixed | Runtime par parts badal sakte ho |

Real-life:

- Dog IS-A Animal → Inheritance
- Teacher IS-A Person → Inheritance
- Car HAS-A Engine → Composition
- Laptop HAS-A Keyboard → Composition

## Inheritance kab problem banta hai? (Senior understanding)

Socho tumne aise classes banayi:

```js
class Bird {
  fly() { return "Flying"; }
}
class Penguin extends Bird {}

console.log(new Penguin().fly()); // "Flying" ← galat! Penguin udta nahi
```

Ab `fly()` ko override karke error throw karo toh bhi design toota hua hai. Aur agar "RobotDuck" chahiye jo swim + fly kare par khaata nahi? Inheritance tree bigadne lagta hai. Isko **fragile base class / gorilla-banana problem** kehte hain: "Tumhe banana chahiye tha, mila gorilla jo banana pakde hue hai aur poora jungle."

**Composition se same problem:**

```js
const canFly  = { fly()  { return `${this.name} flies`; } };
const canSwim = { swim() { return `${this.name} swims`; } };
const canEat  = { eat()  { return `${this.name} eats`; } };

function createDuck(name)      { return Object.assign({ name }, canFly, canSwim, canEat); }
function createPenguin(name)   { return Object.assign({ name }, canSwim, canEat); }
function createRobotDuck(name) { return Object.assign({ name }, canFly, canSwim); }

console.log(createPenguin("Pingu").swim()); // Pingu swims
console.log(createPenguin("Pingu").fly);    // undefined – correctly can't fly
console.log(createRobotDuck("R2").fly());   // R2 flies
```

### Composition ka real power: parts swap karna

```js
class PetrolEngine   { start() { return "Petrol engine vroom"; } }
class ElectricEngine { start() { return "Electric engine hum"; } }

class Car {
  constructor(engine) {          // engine bahar se diya (dependency injection)
    this.engine = engine;
  }
  start() {
    return this.engine.start();
  }
}

console.log(new Car(new PetrolEngine()).start());   // Petrol engine vroom
console.log(new Car(new ElectricEngine()).start()); // Electric engine hum
```

Car class change kiye bina engine badal diya. Inheritance (`class ElectricCar extends Car`) se har combination ke liye nayi class banani padti.

> **Golden rule:** "Favour composition over inheritance." Inheritance tab use karo jab **genuine IS-A** relationship ho aur parent ka **har** behaviour child par sahi baithe (Liskov principle – SOLID mein padhenge).

## Interview questions

- **Q1: Inheritance vs Composition?** Inheritance reuses a parent class's behaviour (IS-A). Composition builds behaviour by holding and delegating to other objects (HAS-A).
- **Q2: Which is better?** Composition is usually preferred for flexible, loosely coupled code. Inheritance fits when there is a true IS-A relationship and a stable base class.
- **Q3: Problems with deep inheritance?** Tight coupling, fragile base class (parent change breaks children), forced unwanted behaviour, hard to combine features.

> **Yaad rakho:** Har jagah composition best nahi hota. Requirement dekh kar choose karo.


## Silly doubts (koi sawaal chhota nahi hota)

::: details Composition mein code zyada likhna padta hai?
Thoda sa (delegation methods). Badle mein flexibility milti hai – parts runtime par swap kar sakte ho.
:::

::: details React mein composition kahan hai?
children prop, custom hooks, aur components ko andar rakhna – sab composition hai. React team inheritance use karne se mana karti hai.
:::

::: details Gorilla-banana problem kya hai?
Inheritance se ek method chahiye tha, par parent ki saari cheezein (aur unki dependencies) saath aa gayi.
:::
