# Association, aggregation, composition

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A{"A is a kind of B?"} -- yes --> I["Inheritance"]
  A -- no --> B{"A holds B inside it?"}
  B -- no --> S["Association (uses / knows)"]
  B -- yes --> C{"A creates B and B dies with A?"}
  C -- yes --> CO["Composition ◆ (House–Rooms)"]
  C -- no --> AG["Aggregation ◇ (Department–Employees)"]
```


Teacher student ko padhata hai. Dono independently exist karte hain. Teacher ke bina student exist kar sakta hai, aur vice versa – par dono ke beech relationship hai.

**Association = two independent objects connected/interacting with each other ("uses" / "knows").**

```js
class Student {
  constructor(name) {
    this.name = name;
  }
}

class Teacher {
  constructor(name) {
    this.name = name;
  }

  teach(student) {
    console.log(`${this.name} is teaching ${student.name}`);
  }
}

const teacher1 = new Teacher("Rahul");
const student1 = new Student("Isha");

teacher1.teach(student1); // Rahul is teaching Isha
```

Dono objects alag bane. Teacher sirf student ko **use** karta hai, own nahi karta.

Real-life: Teacher–Student, Doctor–Patient, Customer–Order.

> Relationship ko store bhi kar sakte ho: `student1.teacher = teacher1`. Phir bhi koi kisi ka owner nahi hai.

## Aggregation

IT Department mein Employee A, B, C hain. Department delete ho jaaye toh kya employees khatam ho jaayenge? **Nahi** – wo doosre department mein move ho sakte hain.

**Aggregation = weak HAS-A relationship; part independently exist kar sakta hai.**

```js
class Employee {
  constructor(name) {
    this.name = name;
  }
}

class Department {
  constructor(name, employees) {
    this.name = name;
    this.employees = employees;     // bahar se aaye hue objects
  }

  showEmployees() {
    this.employees.forEach(employee => console.log(employee.name));
  }
}

const emp1 = new Employee("Aman");
const emp2 = new Employee("Riya");

const itDepartment = new Department("IT", [emp1, emp2]);
itDepartment.showEmployees();
// Aman
// Riya
```

**Important:** Department ne employees ko **create nahi kiya**. Wo pehle se exist kar rahe the, sirf pass kiye gaye. Department hata do – `emp1`, `emp2` abhi bhi hain aur doosre department mein ja sakte hain.

## Composition

House ke andar Rooms hain. Ye rooms **isi House ke parts** ke roop mein bane hain. House destroy ho jaaye toh uske rooms ka existence bhi khatam maana jaata hai.

**Isi wajah se ye Composition ka example hai** – part ka lifecycle owner par depend karta hai.

**Composition = strong HAS-A relationship; owner parts ko create aur manage karta hai.**

```js
class Room {
  constructor(type) {
    this.type = type;
  }
}

class House {
  constructor() {
    this.rooms = [                 // House khud rooms create karta hai
      new Room("Bedroom"),
      new Room("Kitchen"),
      new Room("Living Room")
    ];
  }

  showRooms() {
    this.rooms.forEach(room => console.log(room.type));
  }
}

const myHouse = new House();
myHouse.showRooms();
// Bedroom
// Kitchen
// Living Room
```

**Key line:** `this.rooms = [new Room(...)]` – House khud Room objects banata hai, koi bahar se nahi deta. Conceptually House in rooms ka **owner** hai.

> **Senior clarification:** JavaScript garbage collection **reachability** par chalta hai. Parent delete karne se child automatically destroy nahi hota agar kahin aur se reference ho. Composition ka "dependent lifecycle" ek **design concept** hai – JS isko enforce nahi karta. Isliye composed parts ko bahar expose mat karo.

## Teeno ka exact difference

| Concept | Relationship | Lifecycle | Kaun create karta hai | Example |
|---|---|---|---|---|
| Association | Uses / knows | Independent | Bahar | Teacher – Student |
| Aggregation | Weak HAS-A | Independent | Bahar, phir pass | Department – Employees |
| Composition | Strong HAS-A | Owner par dependent | Owner khud | House – Rooms |

**Easy trick:**

- Association: Teacher **knows** Student.
- Aggregation: Department **has** Employees (jo chhod ke ja sakte hain).
- Composition: House **owns** Rooms (jo House ke bina nahi bachte).

### UML symbols (LLD interviews mein kaam aayenge)

| Relationship | UML symbol |
|---|---|
| Association | Simple line `A ——— B` |
| Aggregation | Khaali diamond owner side par `Department ◇——— Employee` |
| Composition | Bhara diamond owner side par `House ◆——— Room` |
| Inheritance | Khaali triangle arrow parent ki taraf `Dog ———▷ Animal` |

## Senior-level understanding

Ye JavaScript keywords nahi hain – object-oriented **design concepts** hain. Difference in sawaalon se decide hota hai:

1. Objects ke beech relationship kya hai?
2. Ownership kiske paas hai?
3. Kya child independently exist kar sakta hai?
4. Object ko create aur manage kaun kar raha hai?

**LLD example – Library system:**

- `Library ◆— Shelf` (composition: shelves library ke saath hi exist karti hain)
- `Library ◇— Book` (aggregation: books doosri library mein transfer ho sakti hain)
- `Member — Book` (association: member book borrow karta hai)

## Interview questions

- **Q1: Can aggregation exist without composition?** Yes. Aggregation has independent lifecycles; composition is stronger ownership.
- **Q2: Is composition possible in JS?** Yes – create and manage the part objects inside the owner class and don't share them outside.
- **Q3: Does JS destroy child objects when the parent is deleted?** No. GC is reachability-based. If something else references the child, it stays alive.
- **Q4: Association vs aggregation?** Association is any relationship between objects. Aggregation is a specific whole–part (HAS-A) relationship where parts live independently.


## Silly doubts (koi sawaal chhota nahi hota)

::: details Aggregation aur composition code mein alag dikhte hain?
Fark sirf ownership ka hai: composition mein owner khud new karta hai aur bahar share nahi karta. Aggregation mein object bahar se aata hai.
:::

::: details Interview mein UML diamond galat bana diya toh?
Bada issue nahi, par bol ke explain karo: 'filled diamond = strong ownership'. Interviewer reasoning dekhta hai.
:::

::: details Association ek taraf ho sakta hai?
Haan. Teacher student ko jaanta hai par student teacher ko nahi – unidirectional association.
:::
