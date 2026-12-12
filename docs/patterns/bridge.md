# Bridge

<p class="lead">Structural pattern · do dimensions ko alag-alag badlo</p>

::: tip Ek line mein
Jab cheez **do dimensions** mein badalti hai (kya + kaise), inheritance ki jagah dono ko alag hierarchies mein rakho aur composition se jodo.
:::

**Real-life:** TV remote aur TV. Remote (basic/advanced) aur TV brand (Sony/LG) alag-alag badalte hain. Har combination ki class nahi banate – remote ke andar ek TV hota hai.

## Picture – UML class diagram

```mermaid
classDiagram
  class Notification {
    <<abstract>>
    #channel Channel
    +notify(user string) string
  }
  class OtpNotification
  class PromoNotification
  class Channel {
    <<interface>>
    +deliver(to string, text string) string
  }
  class EmailChannel
  class SmsChannel
  Notification <|-- OtpNotification
  Notification <|-- PromoNotification
  Notification o-- Channel : bridge
  Channel <|.. EmailChannel
  Channel <|.. SmsChannel
```

## Problem – pattern ke bina

Inheritance se: `OtpEmail`, `OtpSms`, `OtpWhatsApp`, `PromoEmail`, `PromoSms`, `PromoWhatsApp`… **types × channels** classes. 3 types × 4 channels = 12 classes.

## Code (TypeScript)

```ts
interface Channel {
  deliver(to: string, text: string): string;
}
class EmailChannel implements Channel { deliver(to: string, t: string) { return `📧 ${to}: ${t}`; } }
class SmsChannel implements Channel { deliver(to: string, t: string) { return `📱 ${to}: ${t}`; } }

abstract class Notification {
  constructor(protected channel: Channel) {}        // ← the bridge
  abstract notify(user: string): string;
}

class OtpNotification extends Notification {
  notify(user: string) {
    const otp = 4321;
    return this.channel.deliver(user, `Your OTP is ${otp}`);
  }
}
class PromoNotification extends Notification {
  notify(user: string) {
    return this.channel.deliver(user, "50% off today!");
  }
}

console.log(new OtpNotification(new SmsChannel()).notify("isha"));     // 📱 isha: Your OTP is 4321
console.log(new PromoNotification(new EmailChannel()).notify("isha")); // 📧 isha: 50% off today!
```

Ab 3 types + 4 channels = **7 classes**, 12 nahi. Naya channel = ek class, sab types ke saath chalega.

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Do (ya zyada) independent dimensions of change | Sirf ek dimension badalta hai (Strategy kaafi) |
| Implementation runtime par swap karni ho | Design pehle se simple hai |

## Real world mein kahan dikhta hai

- Notification type × channel
- Shapes × renderers (SVG / Canvas)
- Database drivers: JDBC/ORM abstraction × vendor driver
- Remote × device

## Silly doubts (koi sawaal chhota nahi hota)

::: details Bridge aur Strategy same lagte hain.
Code structure milta-julta hai. Bridge upfront design hai do hierarchies alag rakhne ke liye; Strategy ek algorithm swap karne ke liye.
:::

::: details Bridge aur Adapter?
Adapter baad mein mismatch theek karta hai. Bridge shuru se design karte hain taaki do parts independent rahein.
:::

## Interview questions

1. **Bridge kab?**  
   When an abstraction and its implementation should vary independently, avoiding a cartesian product of subclasses.

## Quick quiz

1. 4 types × 5 channels – Bridge se kitni concrete classes?  
   **A.** 20 · **B.** 9 · **C.** 4 · **D.** 5
2. Bridge kis cheez se 'jodta' hai?  
   **A.** Inheritance · **B.** Composition · **C.** Static · **D.** Global

::: details Answers (click to open)
1 → **B** – 4 + 5.  
2 → **B**
:::
