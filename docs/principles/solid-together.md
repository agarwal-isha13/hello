# All 5 together – Notification system

Ek example jo **paanchon** principles follow karta hai:

```ts
// I – chhote interfaces
interface Notifier {
  send(to: string, message: string): void;
}

interface Logger {
  log(msg: string): void;
}

// S – har class ka ek kaam
class EmailNotifier implements Notifier {
  send(to: string, message: string) { console.log(`Email to ${to}: ${message}`); }
}

class SmsNotifier implements Notifier {
  send(to: string, message: string) { console.log(`SMS to ${to}: ${message}`); }
}

// O – naya channel = nayi class; NotificationService nahi badlega
class WhatsAppNotifier implements Notifier {
  send(to: string, message: string) { console.log(`WhatsApp to ${to}: ${message}`); }
}

class ConsoleLogger implements Logger {
  log(msg: string) { console.log(`[log] ${msg}`); }
}

// D – interfaces par depend, constructor se injection
// L – koi bhi Notifier lagao, sab ek jaisa kaam karte hain
class NotificationService {
  constructor(private channels: Notifier[], private logger: Logger) {}

  notifyAll(to: string, message: string) {
    for (const channel of this.channels) {
      channel.send(to, message);
    }
    this.logger.log(`Sent "${message}" via ${this.channels.length} channels`);
  }
}

const service = new NotificationService(
  [new EmailNotifier(), new SmsNotifier(), new WhatsAppNotifier()],
  new ConsoleLogger()
);

service.notifyAll("Isha", "Your order is shipped");
// Email to Isha: Your order is shipped
// SMS to Isha: Your order is shipped
// WhatsApp to Isha: Your order is shipped
// [log] Sent "Your order is shipped" via 3 channels
```


## Silly doubts (koi sawaal chhota nahi hota)

::: details Real project mein SOLID kahan se shuru karun?
Sabse pehle D (inject karo) aur S (badi class todo). Ye do sabse zyada fayda dete hain.
:::
