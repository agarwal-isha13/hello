# Abstraction (abstract class & interface)

## Flowchart – ek nazar mein

```mermaid
flowchart LR
  U["User"] -- "makeCoffee()" --> P["Public method"]
  P --> H1["boilWater (private)"]
  P --> H2["brewCoffee (private)"]
  P --> H3["pourCoffee (private)"]
  subgraph Hidden
    H1
    H2
    H3
  end
```


**Abstraction = User ko sirf zaroori cheez dikhana, internal details hide karna.**

Real-life: car chalate waqt accelerator, brake, steering use karti ho – engine ka fuel injection jaanna zaroori nahi.

```js
class CoffeeMachine {
  makeCoffee() {
    this.#boilWater();
    this.#brewCoffee();
    this.#pourCoffee();
    return "Coffee is ready";
  }

  #boilWater()  { console.log("Boiling water"); }
  #brewCoffee() { console.log("Brewing coffee"); }
  #pourCoffee() { console.log("Pouring coffee"); }
}

const machine = new CoffeeMachine();
console.log(machine.makeCoffee());
// Boiling water
// Brewing coffee
// Pouring coffee
// Coffee is ready
```

User ko sirf `makeCoffee()` call karna hai. Teen internal steps hidden hain.

### Encapsulation vs Abstraction (interview favourite)

| Encapsulation | Abstraction |
|---|---|
| Data + methods bundle karta hai | Implementation details hide karta hai |
| Controlled access deta hai | Simple interface deta hai |
| Focus: data **kaise** protect ho | Focus: user ko **kya** dikhe |
| Example: private balance | Example: `makeCoffee()` |

> **Easy trick:** Encapsulation = taala (protection). Abstraction = remote ka button (simplicity).

### Abstract-like class in JavaScript

JavaScript mein `abstract` keyword nahi hai, par convention se bana sakte hain:

```js
class PaymentService {
  constructor() {
    if (new.target === PaymentService) {
      throw new Error("PaymentService is abstract; extend it instead");
    }
  }

  pay(amount) {                          // common logic (template)
    if (amount <= 0) throw new Error("Invalid amount");
    return this.process(amount);
  }

  process(amount) {                      // "abstract" method
    throw new Error("Subclass must implement process()");
  }
}

class UpiService extends PaymentService {
  process(amount) {
    return `UPI payment of ${amount} done`;
  }
}

console.log(new UpiService().pay(300)); // UPI payment of 300 done
// new PaymentService();                 // Error: PaymentService is abstract
```

`new.target` batata hai ki `new` kis class par call hua.

### Abstract class aur Interface in TypeScript (LLD ke liye zaroori)

LLD interviews mein proper interfaces chahiye hote hain. TypeScript ye language level par deta hai:

```ts
// Interface = contract: "kya karna hai", "kaise" nahi
interface Notifier {
  send(to: string, message: string): Promise<void>;
}

// Abstract class = contract + kuch common code
abstract class BaseNotifier implements Notifier {
  protected log(msg: string) {           // real protected keyword
    console.log(`[${this.constructor.name}] ${msg}`);
  }

  abstract send(to: string, message: string): Promise<void>;
}

class EmailNotifier extends BaseNotifier {
  async send(to: string, message: string) {
    this.log(`Email to ${to}: ${message}`);
  }
}

class SmsNotifier extends BaseNotifier {
  async send(to: string, message: string) {
    this.log(`SMS to ${to}: ${message}`);
  }
}

// const n = new BaseNotifier();  // Error: cannot create instance of abstract class
const notifiers: Notifier[] = [new EmailNotifier(), new SmsNotifier()];
notifiers.forEach(n => n.send("isha", "Order shipped"));
```

| Interface | Abstract class |
|---|---|
| Sirf contract (no code) | Contract + shared code |
| Ek class kai interfaces implement kar sakti hai | Ek class sirf ek class extend kar sakti hai |
| Runtime par exist nahi karta (TS only) | Runtime par JS class banti hai |
| "Can do" relationship | "Is a" relationship |

**Interview questions – Abstraction**

- **Q: What is abstraction?** Hiding implementation details and exposing only essential behaviour through a simple interface.
- **Q: Does JavaScript support abstract classes?** Not natively. Use conventions (`new.target`, throwing in base methods). TypeScript supports `abstract` and `interface`.
- **Q: Interface vs abstract class?** Interface = pure contract, multiple allowed. Abstract class = contract + shared implementation, single inheritance.


## Silly doubts (koi sawaal chhota nahi hota)

::: details Abstraction aur encapsulation same lagte hain, fark ek line mein?
Encapsulation = data ko lock karna (kaise protect). Abstraction = complexity chhupana (user ko kya dikhe).
:::

::: details Interface runtime par exist karta hai?
Nahi. TypeScript interface compile hone ke baad gayab ho jaata hai. Sirf type-checking ke liye hai.
:::

::: details Abstract class ka object kyun nahi banta?
Kyunki wo adhoori hai – kuch methods ka code hi nahi hai. Child class poora karti hai.
:::

::: details Interface kab, abstract class kab?
Sirf contract chahiye → interface. Contract + common code share karna hai → abstract class.
:::
