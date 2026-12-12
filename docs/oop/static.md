# Static members

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A{"Method ko object ka data chahiye (this.name)?"} -- yes --> B["Normal instance method"]
  A -- no --> C{"Class se related hai? (factory, counter, config)"}
  C -- yes --> D["static method"]
  C -- no --> E["Simple function, class ke bahar"]
```


## Static Methods aur Properties

Normal methods **object** se call hote hain. Static methods **class** se call hote hain.

```js
class User {
  static appName = "My Application"; // static property
  static count = 0;

  constructor(name) {
    this.name = name;
    User.count++;
  }

  greet() {
    return `Hello ${this.name}`;
  }

  static getAppName() {
    return User.appName;
  }
}

const user = new User("Isha");
console.log(user.greet());        // Hello Isha
console.log(User.getAppName());   // My Application
console.log(User.count);          // 1
// user.getAppName();             // TypeError: not a function
```

> **Senior use case:** Static methods tab useful hain jab kaam kisi particular instance ke data par depend nahi karta – jaise factory methods (`User.fromJSON(data)`), utility operations, ya class-level counters. Lekin har utility ko static class mein rakhna zaroori nahi – simple function bhi kaafi hai.


## Silly doubts (koi sawaal chhota nahi hota)

::: details Static method ke andar this kya hota hai?
Class khud (User). Isliye static method mein this.count matlab User.count.
:::

::: details Object se static method call kyun nahi hota?
Kyunki static method class par stored hai, prototype par nahi. Object ki chain mein wo milta hi nahi.
:::

::: details Static aur global function mein kya fark?
Static class ke naam ke andar organized rehta hai (User.fromJSON). Global function kisi ke andar nahi.
:::
