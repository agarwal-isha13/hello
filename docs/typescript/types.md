# Types & inference

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Value ka type pata hai?"] -- yes --> B["Specific type: string, number, User"]
  A -- "no, bahar se aaya (API, JSON)" --> C["unknown"]
  C --> D["Check karo: typeof / in / schema"]
  D --> B
  A -- "kuch bhi chalega (avoid!)" --> E["any – type safety OFF"]
```

## Basic types

```ts
let userName: string = "Isha";
let age: number = 25;
let isActive: boolean = true;
let skills: string[] = ["TS", "React"];
let point: [number, number] = [10, 20];       // tuple – fixed length
let nothing: null = null;
let notSet: undefined = undefined;

console.log(typeof userName, typeof age, skills.length, point[1]);
// Output: string number 2 20
```

## Inference – TS khud samajh leta hai

```ts
let city = "Delhi";        // TS: city is string
// city = 10;              // ❌ Error: number is not assignable to string

const role = "admin";      // TS: role is literally "admin" (const can't change)

function add(a: number, b: number) {
  return a + b;            // TS: return type is number (inferred)
}

console.log(add(2, 3));    // Output: 5
```

**Rule of thumb:** function parameters par type **likho**. Variables aur return types ko TS khud infer karne do (jab obvious ho).

## Union types – "ya ye, ya wo"

```ts
type Id = string | number;

function printId(id: Id) {
  if (typeof id === "string") {
    console.log(id.toUpperCase());   // yahan TS jaanta hai: string
  } else {
    console.log(id.toFixed(1));      // yahan: number
  }
}

printId("abc"); // ABC
printId(42);    // 42.0
```

Ye `typeof` check **narrowing** kehlata hai.

## Literal types – sirf kuch fixed values

```ts
type Direction = "UP" | "DOWN";
type VehicleSize = "SMALL" | "MEDIUM" | "LARGE";

function move(dir: Direction) {
  return `Elevator moving ${dir}`;
}

console.log(move("UP"));   // Elevator moving UP
// move("LEFT");           // ❌ Error: "LEFT" is not assignable to Direction
```

LLD mein bahut kaam aata hai: parking spot size, order status, elevator direction.

## `any` vs `unknown`

```ts
function parseAny(json: string): any {
  return JSON.parse(json);
}
const a = parseAny('{"x":1}');
try {
  a.foo.bar;               // ✅ compile ho jaata hai…
} catch {
  console.log("💥 runtime crash"); // …par runtime par crash!
}

function parseSafe(json: string): unknown {
  return JSON.parse(json);
}
const b = parseSafe('{"x":1}');
// b.x;                    // ❌ Error: 'b' is of type 'unknown'
if (typeof b === "object" && b !== null && "x" in b) {
  console.log((b as { x: number }).x); // 1 – check ke baad safe
}
```

| `any` | `unknown` |
|---|---|
| Type checking band | Type checking on |
| Kuch bhi kar sakte ho | Pehle check karna padega |
| Bugs chhupata hai | Bugs pakadta hai |

## `void` aur `never`

```ts
function log(msg: string): void {      // kuch return nahi karta
  console.log(msg);
}

function fail(msg: string): never {    // kabhi normally return nahi karta
  throw new Error(msg);
}

log("hello");                          // hello
```

`never` ka best use – **exhaustive check** (saare cases cover hue ya nahi):

```ts
type Shape = { kind: "circle"; r: number } | { kind: "square"; side: number };

function area(s: Shape): number {
  switch (s.kind) {
    case "circle": return Math.PI * s.r ** 2;
    case "square": return s.side ** 2;
    default: {
      const unreachable: never = s;   // naya shape add kiya aur case bhool gaye? ❌ Error yahan
      return unreachable;
    }
  }
}

console.log(area({ kind: "square", side: 3 })); // 9
```

## Common mistakes

- ❌ Har jagah `any` likh dena taaki error chala jaaye  
  ✅ `unknown` + check, ya sahi type likho
- ❌ Har variable par type likhna (`let x: number = 5`)  
  ✅ Obvious jagah inference par chhod do
- ❌ `as` se zabardasti type badalna (`data as User`) bina check ke  
  ✅ Pehle validate karo (Zod), phir type

## Silly doubts (koi sawaal chhota nahi hota)

::: details TS ka type runtime par check hota hai?
Nahi. `typeof x === 'string'` JS ka runtime check hai. TS ke `: string` sirf compile time ke liye hain.
:::

::: details Array likhne ke do tareeke? `string[]` aur `Array<string>`?
Dono same. `string[]` chhota hai, wahi use karo.
:::

::: details null aur undefined dono kyun?
JS se aaye hain. `undefined` = value set hi nahi hui, `null` = jaan-boojh ke khaali. `strict` mode mein TS dono ko alag maanta hai.
:::

::: details Type annotation aur type assertion mein fark?
`let x: User = …` – TS check karta hai. `… as User` – tum TS ko bolti ho 'mujh par bharosa karo', check nahi hota.
:::

## Quick quiz

1. `let x = 'hi'` – x ka type?  
   **A.** any · **B.** string · **C.** 'hi' · **D.** unknown
2. Bahar se aaye JSON ke liye best type?  
   **A.** any · **B.** unknown · **C.** never · **D.** object
3. `never` ka sabse useful use?  
   **A.** Return value · **B.** Exhaustive switch check · **C.** Optional fields · **D.** Loops

::: details Answers (click to open)
1 → **B** – let hai, toh string infer hota hai.  
2 → **B** – Check karne ke baad use karo.  
3 → **B**
:::
