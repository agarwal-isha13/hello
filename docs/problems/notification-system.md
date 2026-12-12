# Notification System

<p class="lead">Medium · Patterns: Strategy/Factory (channels), Observer, Template, Retry (Decorator)</p>

::: tip Pehle khud try karo
45 minute ka timer lagao. Requirements padh ke khud diagram aur code banao, phir neeche se milao.
:::

## Problem

Multi-channel notification service: email, SMS, push. User preferences respect karo, templates fill karo, fail hone par retry, aur har attempt log karo.

## Step 1 – Requirements

**Functional (must have):**

- Channels: EMAIL, SMS, PUSH (pluggable)
- User preferences: kaunse channels ON
- Templates with variables (jaise name, orderId)
- Retry with backoff on failure (max 3)
- Delivery log/status
- Events trigger notifications (order shipped → notify)

**Out of scope (bol do):**

- Real providers (SES, Twilio)
- Scheduling, rate limits (extension)

**Clarifying questions (aur hamara assumption):**

| Question | Assumption |
|---|---|
| Priority? | Extension: high priority skips quiet hours |
| Ek channel fail – baaki? | Independent, baaki bheje jaayenge |

## Step 2 – Entities

| Class / type | Responsibility |
|---|---|
| `Channel` | interface send(to, text) |
| `RetryingChannel` | decorator around channel |
| `TemplateStore` | template id → text; render |
| `PreferenceStore` | user → channels |
| `NotificationService` | fan-out, log |
| `EventBus` | domain events → service |

## Step 3 – Class diagram

```mermaid
classDiagram
  class NotificationService {
    +notify(userId, templateId, vars) Result[]
  }
  class Channel {
    <<interface>>
    +type ChannelType
    +send(to string, text string) void
  }
  class EmailChannel
  class SmsChannel
  class PushChannel
  class RetryingChannel {
    -inner Channel
    -maxAttempts number
  }
  class TemplateStore {
    +render(id, vars) string
  }
  class PreferenceStore {
    +channelsFor(userId) ChannelType[]
  }
  NotificationService --> Channel
  NotificationService --> TemplateStore
  NotificationService --> PreferenceStore
  Channel <|.. EmailChannel
  Channel <|.. SmsChannel
  Channel <|.. PushChannel
  Channel <|.. RetryingChannel
  RetryingChannel o-- Channel
```

## Step 4 & 5 – Code (TypeScript)

```ts
type ChannelType = "EMAIL" | "SMS" | "PUSH";
interface User { id: string; name: string; email: string; phone: string; }

interface Channel {
  readonly type: ChannelType;
  send(user: User, text: string): Promise<void>;
}

class EmailChannel implements Channel {
  readonly type = "EMAIL" as const;
  async send(u: User, t: string) { console.log(`  📧 ${u.email}: ${t}`); }
}
class SmsChannel implements Channel {
  readonly type = "SMS" as const;
  private calls = 0;
  async send(u: User, t: string) {
    if (++this.calls < 3) throw new Error("SMS gateway timeout");   // flaky provider
    console.log(`  📱 ${u.phone}: ${t}`);
  }
}
class PushChannel implements Channel {
  readonly type = "PUSH" as const;
  async send(u: User, t: string) { console.log(`  🔔 ${u.id}: ${t}`); }
}

class RetryingChannel implements Channel {                       // Decorator
  constructor(private inner: Channel, private max = 3, private baseDelayMs = 1) {}
  get type() { return this.inner.type; }
  async send(u: User, t: string) {
    for (let attempt = 1; ; attempt++) {
      try { return await this.inner.send(u, t); }
      catch (e) {
        if (attempt >= this.max) throw e;
        await new Promise(r => setTimeout(r, this.baseDelayMs * 2 ** attempt));   // exponential backoff
      }
    }
  }
}

class TemplateStore {
  private t = new Map<string, string>([
    ["ORDER_SHIPPED", "Hi {{name}}, your order {{orderId}} is on the way!"],
  ]);
  render(id: string, vars: Record<string, string>) {
    const tpl = this.t.get(id);
    if (!tpl) throw new Error(`No template ${id}`);
    return tpl.replace(/{{(\w+)}}/g, (_, k) => vars[k] ?? "");
  }
}

class NotificationService {
  private channels: Map<ChannelType, Channel>;
  readonly log: string[] = [];
  constructor(channels: Channel[], private templates: TemplateStore,
              private prefs: (userId: string) => ChannelType[]) {
    this.channels = new Map(channels.map(c => [c.type, c]));
  }

  async notify(user: User, templateId: string, vars: Record<string, string>) {
    const text = this.templates.render(templateId, { name: user.name, ...vars });
    const results = await Promise.allSettled(
      this.prefs(user.id).map(async type => {
        const ch = this.channels.get(type);
        if (!ch) throw new Error(`${type} not configured`);
        await ch.send(user, text);
        return type;
      }),
    );
    results.forEach((r, i) => {
      const type = this.prefs(user.id)[i];
      this.log.push(r.status === "fulfilled" ? `${type}: SENT` : `${type}: FAILED (${(r.reason as Error).message})`);
    });
    return this.log;
  }
}

// Observer: domain event → notification
type Listener = (payload: { user: User; orderId: string }) => void;
const listeners: Record<string, Listener[]> = {};
const on = (evt: string, fn: Listener) => (listeners[evt] ??= []).push(fn);
const emit = (evt: string, p: { user: User; orderId: string }) => listeners[evt]?.forEach(fn => fn(p));

// ---------------- demo ----------------
const svc = new NotificationService(
  [new EmailChannel(), new RetryingChannel(new SmsChannel()), new PushChannel()],
  new TemplateStore(),
  userId => (userId === "u1" ? ["EMAIL", "SMS"] : ["PUSH"]),
);

on("order.shipped", async ({ user, orderId }) => {
  await svc.notify(user, "ORDER_SHIPPED", { orderId });
  console.log(svc.log);
});

emit("order.shipped", { user: { id: "u1", name: "Isha", email: "isha@x.com", phone: "98xxxx" }, orderId: "OD-77" });
//   📧 isha@x.com: Hi Isha, your order OD-77 is on the way!
//   📱 98xxxx: Hi Isha, your order OD-77 is on the way!      (after 2 retries)
// [ 'EMAIL: SENT', 'SMS: SENT' ]
```

## Code walkthrough

1. Har channel ek class (Strategy); naya WhatsApp channel = nayi class, service same.
2. RetryingChannel decorator – kisi bhi channel par retry + exponential backoff laga do.
3. Template variables replace – content aur code alag.
4. `Promise.allSettled` – ek channel fail ho toh baaki rukte nahi; har result log.
5. Event bus (Observer) – Order module ko notification details nahi pata.

## Patterns & principles used

| Where | What |
|---|---|
| Channels | Strategy + map/Factory |
| RetryingChannel | Decorator |
| order.shipped listener | Observer / Pub-Sub |
| NotificationService | Facade |

## Step 6 – Extensions (interviewer poochega)

| Ask | How the design handles it |
|---|---|
| Quiet hours (no SMS 10pm–8am) | `QuietHoursChannel` decorator ya preference rule |
| Bulk 1M notifications | Queue (BullMQ/SQS) + worker pool; service sirf enqueue kare |
| Dedup (same msg twice) | Idempotency key = event id + channel |
| WhatsApp | New Channel class |

## Follow-up questions

::: details Sync ya async bhejoge?
Production mein async: API event ko queue mein daale, workers bhejein – user request fast.
:::

::: details Provider down ho toh?
Retry with backoff; phir fallback provider (Chain: Twilio → MSG91); phir dead-letter queue.
:::
