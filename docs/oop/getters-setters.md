# Getters & setters

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["emp.salary = -10"] --> B["set salary(amount) runs"]
  B --> C{"amount < 0?"}
  C -- yes --> D["throw Error"]
  C -- no --> E["save into private salary"]
  F["emp.salary"] --> G["get salary() runs → returns private salary"]
```


## Getters aur Setters

**Getter** ek method hai jo property ki tarah read hota hai. **Setter** ek method hai jo property set karte waqt chalta hai – validation ke liye best.

```js
class Employee {
  #salary = 0;

  constructor(firstName, lastName) {
    this.firstName = firstName;
    this.lastName = lastName;
  }

  get fullName() {               // getter
    return `${this.firstName} ${this.lastName}`;
  }

  set fullName(value) {          // setter
    const [first, last] = value.split(" ");
    this.firstName = first;
    this.lastName = last;
  }

  get salary() {
    return this.#salary;
  }

  set salary(amount) {
    if (amount < 0) throw new Error("Salary cannot be negative");
    this.#salary = amount;
  }
}

const emp = new Employee("Isha", "Aggarwal");
console.log(emp.fullName);   // Isha Aggarwal   (no brackets!)
emp.fullName = "Riya Sharma";
console.log(emp.firstName);  // Riya
emp.salary = 50000;
console.log(emp.salary);     // 50000
// emp.salary = -10;         // Error: Salary cannot be negative
```

> **Yaad rakho:** Getter ko `emp.fullName` likhte hain, `emp.fullName()` nahi. Getter bina setter ke ho toh property read-only ban jaati hai.


## Silly doubts (koi sawaal chhota nahi hota)

::: details Getter ko bracket () ke saath call karun?
Nahi. emp.fullName likho. emp.fullName() likhoge toh error aayega (string function nahi hai).
:::

::: details Getter aur normal method mein kab kya?
Jo cheez 'property' jaisi lagti hai aur sasti calculation hai (fullName, area) – getter. Jo kaam karta hai (save, fetch) – method.
:::

::: details Getter ke andar same property ka naam use kiya toh?
get name() { return this.name } – infinite loop (stack overflow). Andar ki value ko alag naam do (#name ya _name).
:::
