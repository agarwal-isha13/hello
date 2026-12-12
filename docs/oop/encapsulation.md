# Encapsulation

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Outside code"] -- "account.balance = -5000 ✗" --> X["Blocked: balance is private"]
  A -- "account.withdraw(500)" --> M["Public method"]
  M --> V{"Valid amount & enough balance?"}
  V -- yes --> U["Update private balance"]
  V -- no --> R["Return error message"]
```


**Encapsulation = Data aur us par kaam karne wale methods ko ek unit (class) mein rakhna, aur controlled access dena.**

Real-life: ATM. Tum card, PIN, amount dete ho – bank ke database ko directly touch nahi karti.

**Without encapsulation (problem):**

```js
const bankAccount = { balance: 10000 };
bankAccount.balance = -50000;   // koi bhi kuch bhi set kar sakta hai!
console.log(bankAccount.balance); // -50000
```

**With encapsulation (`#` private field):**

```js
class BankAccount {
  #balance = 0;

  constructor(initialBalance) {
    if (initialBalance < 0) throw new Error("Invalid opening balance");
    this.#balance = initialBalance;
  }

  deposit(amount) {
    if (amount <= 0) return "Invalid amount";
    this.#balance += amount;
    return "Money deposited";
  }

  withdraw(amount) {
    if (amount <= 0) return "Invalid amount";
    if (amount > this.#balance) return "Insufficient balance";
    this.#balance -= amount;
    return "Money withdrawn";
  }

  getBalance() {
    return this.#balance;
  }
}

const account = new BankAccount(10000);
console.log(account.getBalance());  // 10000
console.log(account.deposit(5000)); // Money deposited
console.log(account.getBalance());  // 15000
console.log(account.withdraw(20000)); // Insufficient balance
// console.log(account.#balance);   // SyntaxError: private field
```

**Line-by-line:**

- `#balance` – private field, class ke bahar access nahi ho sakta.
- `deposit()` / `withdraw()` – public methods, inme validation hai.
- `getBalance()` – read karne ka controlled tareeka.

### Private methods

```js
class Payment {
  #apiKey;

  constructor(apiKey) {
    this.#apiKey = apiKey;
  }

  processPayment(amount) {               // public interface
    if (amount <= 0) throw new Error("Invalid amount");
    return this.#callGateway(amount);
  }

  #callGateway(amount) {                 // private implementation
    return `Charged ${amount} using key ending ${this.#apiKey.slice(-4)}`;
  }
}

const p = new Payment("sk_live_123456");
console.log(p.processPayment(500)); // Charged 500 using key ending 3456
```

> **Senior note:** Real apps mein API secrets environment variables / secret manager mein rakhte hain. Private fields sirf code-level access rokte hain, security ka replacement nahi hain.

### Public, Private aur Protected-like properties

JavaScript mein `protected` keyword **nahi** hai. Teen levels samjho:

| Level | JavaScript | Kaun access kar sakta hai |
|---|---|---|
| Public | `this.name` | Sab |
| Private | `this.#name` | Sirf wahi class (child class bhi nahi!) |
| Protected-like | `this._name` (convention) | Technically sab, par team ka rule: "sirf class aur child classes use karein" |

```js
class Employee {
  #ssn;               // truly private
  _baseSalary;        // "protected" by convention only

  constructor(name, ssn, baseSalary) {
    this.name = name;            // public
    this.#ssn = ssn;
    this._baseSalary = baseSalary;
  }
}

class Manager extends Employee {
  getSalary() {
    return this._baseSalary * 1.5;   // OK: child uses "protected" field
    // return this.#ssn;             // SyntaxError: child cannot read parent's #private
  }
}

const m = new Manager("Isha", "XXX-11", 100000);
console.log(m.getSalary());   // 150000
console.log(m._baseSalary);   // 100000  (works, but convention says: don't!)
```

> **Interview:** TypeScript mein real `protected` keyword hai (compile-time check). Plain JS mein `_` prefix sirf convention hai.

### Closures se encapsulation (class ke bina)

```js
function createCounter() {
  let count = 0;                 // private via closure
  return {
    increment: () => ++count,
    getCount: () => count
  };
}

const counter = createCounter();
counter.increment();
console.log(counter.getCount()); // 1
console.log(counter.count);      // undefined
```

**Interview questions – Encapsulation**

- **Q: What is encapsulation?** Bundling data and methods together and restricting direct access to internal state through controlled interfaces.
- **Q: How do you achieve it in JS?** Classes with `#` private fields/methods, closures, modules, getters/setters.
- **Q: Is encapsulation = data hiding?** No. Data hiding is one part. Encapsulation also means grouping related data and behaviour.
- **Q: Are `#` fields truly private?** Yes, the language enforces them. Even child classes can't access them.


## Silly doubts (koi sawaal chhota nahi hota)

::: details # aur _ mein kya fark hai?
# language enforce karti hai (bahar se access = SyntaxError). _ sirf convention hai, koi bhi access kar sakta hai.
:::

::: details Private field console.log mein dikhta hai?
Node/Chrome devtools debugging ke liye dikha sakte hain, par code se access nahi kar sakte.
:::

::: details Child class parent ka #private use kar sakti hai?
Nahi. Iske liye protected-like (_name) ya parent mein getter/method do.
:::

::: details Encapsulation se security milti hai?
Code-level safety milti hai, real security nahi. Secrets environment variables mein rakho.
:::

::: details Har field private karun?
Jo bahar se seedha badalna khatarnak hai (balance, status) unhe private karo. Simple data (name) public reh sakta hai.
:::
