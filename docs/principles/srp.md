# S – Single Responsibility

## Meaning

**Ek class ka sirf ek kaam hona chahiye – yaani badalne ki sirf ek wajah.**

Real-life: Restaurant mein chef khana banata hai, waiter order leta hai, cashier bill banata hai. Agar ek hi insaan teeno kare toh ek kaam badalne par sab gadbad ho jaata hai.

> **Test:** Class ka kaam ek line mein bolo. Agar "**aur**" lagana pade ("ye user save karta hai **aur** email bhejta hai **aur** validate karta hai") – toh SRP toot raha hai.

## Flowchart – before vs after

<div class="diagram">
<div class="row"><div class="bx bad">UserService<br><small>validate() + save() + sendEmail()</small><br><small>3 reasons to change ✗</small></div></div>
<div class="down">▼ split by responsibility ▼</div>
<div class="row">
<div class="bx">UserValidator<br><small>sirf validation</small></div>
<div class="bx">UserRepository<br><small>sirf database</small></div>
<div class="bx">EmailService<br><small>sirf email</small></div>
</div>
<div class="up">▲ ▲ ▲ teeno ko use karta hai</div>
<div class="row"><div class="bx good">UserService<br><small>sirf flow coordinate karta hai ✓</small></div></div>
</div>

## Bad code

```ts
class UserService {
  register(name: string, email: string) {
    // 1. Validation
    if (!email.includes("@")) throw new Error("Invalid email");

    // 2. Database
    console.log(`INSERT INTO users VALUES ('${name}', '${email}')`);

    // 3. Email
    console.log(`Sending welcome email to ${email}`);
  }
}
```

**Problem:** Database MySQL se MongoDB karna ho, email template badalna ho, ya validation rule badalna ho – teeno ke liye **yahi ek class** kholni padegi. Ek change doosre ko tod sakta hai.

## Good code

```ts
class UserValidator {
  validate(email: string): void {
    if (!email.includes("@")) throw new Error("Invalid email");
  }
}

class UserRepository {
  save(name: string, email: string): void {
    console.log(`Saved ${name} <${email}>`);
  }
}

class EmailService {
  sendWelcome(email: string): void {
    console.log(`Welcome email sent to ${email}`);
  }
}

class UserService {
  constructor(
    private validator: UserValidator,
    private repo: UserRepository,
    private mailer: EmailService
  ) {}

  register(name: string, email: string): void {
    this.validator.validate(email);
    this.repo.save(name, email);
    this.mailer.sendWelcome(email);
  }
}

const service = new UserService(new UserValidator(), new UserRepository(), new EmailService());
service.register("Isha", "isha@gmail.com");
// Saved Isha <isha@gmail.com>
// Welcome email sent to isha@gmail.com
```

**Ab:** email badalna hai → sirf `EmailService`. Database badalna hai → sirf `UserRepository`. Har class ki **ek** wajah hai badalne ki.

## Node.js / Express scenario

Express route mein sab kuch likhna (request parse + business logic + DB query + response) SRP todta hai. Standard layering:

<div class="diagram">
<div class="row">
<div class="bx">Route / Controller<br><small>HTTP request–response</small></div>
<div class="arr">→</div>
<div class="bx">Service<br><small>business rules</small></div>
<div class="arr">→</div>
<div class="bx">Repository<br><small>database queries</small></div>
</div>
</div>

> **Common mistake:** "SRP = ek class mein ek method." **Galat.** Ek class ke kai methods ho sakte hain, bas sab ek hi responsibility ke liye hon (jaise `UserRepository` ke `save`, `findById`, `delete`).


## Silly doubts (koi sawaal chhota nahi hota)

::: details SRP ka matlab ek class mein ek method?
Nahi. Ek responsibility = badalne ki ek wajah. UserRepository ke save, find, delete teeno ek hi responsibility (database) hain.
:::

::: details Classes bahut zyada ho jaayengi?
Thodi zyada hongi, par har ek chhoti aur samajh mein aane wali. Bina wajah mat todo – jab ek class 2–3 alag teams/reasons se badalne lage tab todo.
:::

::: details React component par SRP kaise lagta hai?
Data fetching custom hook mein, UI component mein, formatting utility mein.
:::
