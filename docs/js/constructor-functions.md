# Constructor functions

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Method kahan likhun?"] --> B{"Har object ka alag data?"}
  B -- yes --> C["this.x = ... constructor mein"]
  B -- "no, behaviour sab share karein" --> D["Prototype / class method"]
  D --> E["1 copy in memory for all objects"]
  C --> F["N copies, one per object"]
```


ES6 classes se pehle objects banane ka standard tareeka. Normal function, capital letter se naam, `new` ke saath call.

```js
function Employee(name, salary) {
  this.name = name;
  this.salary = salary;
}

const employee1 = new Employee("Isha", 50000);
const employee2 = new Employee("Rahul", 60000);
console.log(employee1); // Employee { name: 'Isha', salary: 50000 }
```

### Methods prototype par rakho

```js
// BAD: har object ke liye nayi function copy
function EmployeeBad(name) {
  this.name = name;
  this.login = function () { console.log(`${this.name} logged in`); };
}

// GOOD: ek function, sab share karte hain
function Employee(name) {
  this.name = name;
}
Employee.prototype.login = function () {
  console.log(`${this.name} logged in`);
};

const emp1 = new Employee("Isha");
const emp2 = new Employee("Rahul");
console.log(emp1.login === emp2.login); // true – same function shared

const bad1 = new EmployeeBad("A"), bad2 = new EmployeeBad("B");
console.log(bad1.login === bad2.login); // false – two separate copies
```

### Inheritance with constructor functions (old style)

```js
function Animal(name) { this.name = name; }
Animal.prototype.eat = function () { return `${this.name} eats`; };

function Dog(name) {
  Animal.call(this, name);                         // like super(name)
}
Dog.prototype = Object.create(Animal.prototype);   // link chains
Dog.prototype.constructor = Dog;                   // fix constructor pointer
Dog.prototype.bark = function () { return `${this.name} barks`; };

const d = new Dog("Tommy");
console.log(d.eat(), d.bark()); // Tommy eats Tommy barks
```

Yahi kaam `class Dog extends Animal` automatically karta hai.

### Constructor Function vs ES6 Class

| Constructor Function | ES6 Class |
|---|---|
| Traditional approach | Modern syntax |
| `function Employee()` | `class Employee` |
| Methods manually prototype par | Methods automatically prototype par |
| Bina `new` ke call ho sakta hai (bug!) | Bina `new` call karo toh TypeError |
| Hoisted (function declaration) | Hoisted nahi (TDZ) |
| Methods enumerable | Class methods non-enumerable |


## Silly doubts (koi sawaal chhota nahi hota)

::: details Constructor function ka naam capital letter se kyun?
Sirf convention hai, taaki pata chale ki isse new ke saath call karna hai.
:::

::: details new bhool gaye toh?
Non-strict mode mein this global object ban jaata hai aur galti se global variables ban jaate hain. Class mein bina new call karo toh TypeError milta hai, isliye class safer hai.
:::

::: details Aaj kal constructor functions use hote hain?
Naye code mein class use karo. Purane libraries aur interviews mein constructor functions dikhte hain.
:::
