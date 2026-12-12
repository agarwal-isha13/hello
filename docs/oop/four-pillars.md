# The 4 pillars – overview

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  E["Encapsulation: data ko lock"] --> A["Abstraction: complexity chhupao"]
  A --> I["Inheritance: reuse (IS-A)"]
  I --> P["Polymorphism: same call, alag kaam"]
```


## Four Pillars of OOPs

1. **Encapsulation** – data ko protect karna
2. **Abstraction** – complexity hide karna
3. **Inheritance** – reuse karna
4. **Polymorphism** – same method, different behaviour

### Chaaron pillars ek table mein

| Pillar | Main purpose | Example |
|---|---|---|
| Encapsulation | Data protection, controlled access | Private bank balance |
| Abstraction | Implementation details hide karna | `withdraw()` button |
| Inheritance | Reuse aur extend | `SavingsAccount extends BankAccount` |
| Polymorphism | Same interface, different behaviour | `calculateInterest()` har account type mein alag |

**Ek banking example mein chaaron:**

```js
class BankAccount {
  #balance;                                    // Encapsulation
  constructor(balance) { this.#balance = balance; }
  get balance() { return this.#balance; }
  withdraw(amount) {                           // Abstraction
    if (amount > this.#balance) throw new Error("Insufficient balance");
    this.#balance -= amount;
  }
  calculateInterest() { return 0; }
}

class SavingsAccount extends BankAccount {     // Inheritance
  calculateInterest() { return this.balance * 0.04; } // Polymorphism
}

class CurrentAccount extends BankAccount {
  calculateInterest() { return 0; }
}

const accounts = [new SavingsAccount(10000), new CurrentAccount(50000)];
accounts.forEach(a => console.log(a.calculateInterest())); // 400, 0
```


## Silly doubts (koi sawaal chhota nahi hota)

::: details Chaaron pillars ek hi example mein dikha sakte hain?
Haan, neeche banking example dekho – interview mein yahi best answer hai.
:::

::: details Kaunsa pillar sabse important hai?
Real projects mein encapsulation aur polymorphism sabse zyada kaam aate hain. Inheritance kam use karo.
:::
