# Access modifiers

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Property ko kaun use kare?"] --> B{"Sab (bahar ka code bhi)?"}
  B -- yes --> P["public (default)"]
  B -- no --> C{"Child classes ko chahiye?"}
  C -- yes --> PR["protected"]
  C -- no --> PV["private / #private"]
  P --> R{"Kabhi change nahi hoga?"}
  R -- yes --> RO["+ readonly"]
```

## Teen + ek

| Modifier | Class ke andar | Child class | Bahar |
|---|---|---|---|
| `public` | ✅ | ✅ | ✅ |
| `protected` | ✅ | ✅ | ❌ |
| `private` | ✅ | ❌ | ❌ |
| `readonly` | Sirf constructor mein set | read | read |

```ts
class Employee {
  public name: string;
  protected baseSalary: number;
  private ssn: string;
  readonly joinedOn: Date;

  constructor(name: string, baseSalary: number, ssn: string) {
    this.name = name;
    this.baseSalary = baseSalary;
    this.ssn = ssn;
    this.joinedOn = new Date("2024-01-15");
  }
}

class Manager extends Employee {
  salary() {
    return this.baseSalary * 1.5;      // ✅ protected – child use kar sakta hai
    // return this.ssn;                // ❌ private – child bhi nahi
  }
}

const m = new Manager("Isha", 100000, "XX-11");
console.log(m.name, m.salary());       // Isha 150000
// m.baseSalary;                       // ❌ protected – bahar se nahi
// m.joinedOn = new Date();            // ❌ readonly
```

## Parameter properties – shortcut

```ts
class Account {
  constructor(
    public readonly id: string,
    private balance: number,
  ) {}                                  // upar wala saara code ek line mein!

  deposit(amount: number) {
    this.balance += amount;
    return this.balance;
  }
}

const acc = new Account("A1", 500);
console.log(acc.id, acc.deposit(100)); // A1 600
```

LLD interviews mein ye bahut time bachata hai.

## TS `private` vs JS `#private`

```ts
class A {
  private x = 1;      // TS check only
  #y = 2;             // real JS private
  show() { return this.x + this.#y; }
}

const a = new A();
console.log(a.show());                 // 3
console.log((a as any).x);             // 1  ← runtime par access ho gaya!
// (a as any).#y                       // ❌ SyntaxError – truly private
```

| TS `private` | JS `#private` |
|---|---|
| Sirf compile time check | Runtime par bhi enforced |
| `as any` se bypass | Bypass nahi |
| Interview mein common | Library code ke liye strongest |

## Getter-only property (read-only from outside)

```ts
class Order {
  private _status: "NEW" | "PAID" = "NEW";
  get status() { return this._status; }   // bahar se padh sakte ho
  pay() { this._status = "PAID"; }        // badalne ka ek hi rasta
}

const o = new Order();
o.pay();
console.log(o.status);  // PAID
// o.status = "NEW";    // ❌ Error: no setter
```

## Silly doubts (koi sawaal chhota nahi hota)

::: details Default modifier kya hai?
`public`. Kuch na likho toh public.
:::

::: details readonly aur const mein fark?
`const` variable ke liye, `readonly` class/object property ke liye. Dono shallow hain – andar ka object badal sakta hai.
:::

::: details Protected kab use karun?
Jab base class kuch helper data/method child classes ko dena chahti hai par bahar wale ko nahi. Zyada protected = inheritance par zyada nirbharta, dhyaan se.
:::

::: details Interview mein private likhun ya #?
`private` likho – padhne mein saaf hai aur TS interviews mein standard hai. Bata do ki `#` runtime private hai.
:::

## Quick quiz

1. Child class `private` field padh sakti hai?  
   **A.** Haan · **B.** Nahi · **C.** Sirf getter se · **D.** Sirf readonly ho toh
2. `constructor(private balance: number) {}` kya karta hai?  
   **A.** Error · **B.** Private property bana ke assign karta hai · **C.** Public property · **D.** Kuch nahi
3. TS `private` runtime par enforced hai?  
   **A.** Haan · **B.** Nahi

::: details Answers (click to open)
1 → **B**  
2 → **B** – Parameter property shortcut.  
3 → **B** – Sirf compile time; # runtime private hai.
:::
