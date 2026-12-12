# Utility types

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  U["interface User (id, name, email, role)"] --> P["Partial: all optional (update)"]
  U --> PI["Pick: only some fields (preview)"]
  U --> O["Omit: remove fields (create without id)"]
  U --> RO["Readonly: no changes"]
  U --> R["Record: map keys to values"]
```

## Ek type, kai shapes

```ts
interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "member";
}

type UserUpdate  = Partial<User>;                 // { id?, name?, email?, role? }
type UserPreview = Pick<User, "id" | "name">;     // { id, name }
type NewUser     = Omit<User, "id">;              // { name, email, role }
type FrozenUser  = Readonly<User>;                // sab readonly
type RoleCounts  = Record<User["role"], number>;  // { admin: number; member: number }

function update(id: number, changes: UserUpdate) {
  return { id, ...changes };
}

const counts: RoleCounts = { admin: 1, member: 12 };
const draft: NewUser = { name: "Isha", email: "i@x.com", role: "admin" };

console.log(update(1, { name: "Riya" }));   // { id: 1, name: 'Riya' }
console.log(counts.member, draft.role);     // 12 admin
```

## Aur kaam ke utility types

```ts
type Status = "NEW" | "PAID" | "FAILED" | "REFUNDED";

type Final = Exclude<Status, "NEW">;              // "PAID" | "FAILED" | "REFUNDED"
type Bad   = Extract<Status, "FAILED" | "X">;     // "FAILED"
type Name  = NonNullable<string | null>;          // string
type Full  = Required<{ a?: number; b?: string }>;// { a: number; b: string }

function makeOrder(id: number, total: number) {
  return { id, total, createdAt: new Date() };
}
type Order = ReturnType<typeof makeOrder>;        // { id: number; total: number; createdAt: Date }
type Args  = Parameters<typeof makeOrder>;        // [id: number, total: number]

const s: Final = "PAID";
const o: Order = makeOrder(1, 500);
const a: Args = [2, 900];
console.log(s, o.total, a[1]);                    // PAID 500 900
```

## `keyof` aur `typeof`

```ts
const config = { apiUrl: "/api", retries: 3 };
type Config = typeof config;          // { apiUrl: string; retries: number }
type ConfigKey = keyof Config;        // "apiUrl" | "retries"

function getSetting(key: ConfigKey) {
  return config[key];
}
console.log(getSetting("retries"));   // 3
```

## LLD use – DTOs

```ts
interface Booking {
  id: string;
  userId: string;
  seats: number[];
  status: "HELD" | "CONFIRMED";
  createdAt: Date;
}

type CreateBookingDto = Pick<Booking, "userId" | "seats">;   // client sirf ye bhejta hai
type BookingView = Omit<Booking, "userId">;                  // response mein userId nahi

const dto: CreateBookingDto = { userId: "u1", seats: [4, 5] };
console.log(dto.seats.length); // 2
```

**DTO (Data Transfer Object)** = data ka shape jo layers ke beech jaata hai (API request/response). Utility types se ek hi `Booking` se saare DTO ban jaate hain – ek jagah badlo, sab update.

## Silly doubts (koi sawaal chhota nahi hota)

::: details Partial deep hai?
Nahi, sirf top level optional karta hai. Nested object ke andar ki fields required hi rahengi.
:::

::: details Utility types kahan se aate hain? Import karna padta hai?
TypeScript mein built-in hain, import ki zaroorat nahi.
:::

::: details Omit aur Exclude mein confuse ho jaati hoon.
Omit object se **keys** hatata hai (`Omit<User, 'id'>`). Exclude union se **members** hatata hai (`Exclude<Status, 'NEW'>`).
:::

## Quick quiz

1. Update API ke liye best type?  
   **A.** `Required<User>` · **B.** `Partial<User>` · **C.** `Pick<User,'id'>` · **D.** `Readonly<User>`
2. `Omit<User, 'id'>` kya deta hai?  
   **A.** Sirf id · **B.** User bina id ke · **C.** Sab optional · **D.** Error
3. Union se ek member hatana ho toh?  
   **A.** Omit · **B.** Exclude · **C.** Pick · **D.** Partial

::: details Answers (click to open)
1 → **B**  
2 → **B**  
3 → **B**
:::
