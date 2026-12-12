# DRY, KISS, YAGNI

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  A["Code likhne se pehle"] --> Y{"Ye feature abhi chahiye?"}
  Y -- no --> Y1["YAGNI: mat likho"]
  Y -- yes --> K{"Sabse simple tareeka kaunsa?"}
  K --> K1["KISS: wahi likho"]
  K1 --> D{"Same knowledge 3+ jagah repeat?"}
  D -- yes --> D1["DRY: ek jagah le aao"]
  D -- no --> D2["Theek hai, abhi repeat chalega"]
```

## DRY – Don't Repeat Yourself

**Har "knowledge" (rule, formula, config) ka ek hi ghar ho.** Tax rate 18% paanch files mein likha hai aur kal 12% hua – paanch jagah badlo, ek bhool gayi toh bug.

```ts
// ❌ Repeated rule
function invoiceTotal(amount: number) { return amount + amount * 0.18; }
function cartPreview(amount: number) { return amount + amount * 0.18; }

// ✅ One home for the rule
const GST_RATE = 0.18;
const withGst = (amount: number) => amount * (1 + GST_RATE);

console.log(withGst(100)); // 118
```

> **Galat DRY:** do functions jo **aaj** same dikhte hain par alag reasons se badlenge (admin discount vs student discount) – unhe zabardasti merge mat karo. Rule of three: teesri baar repeat ho tab nikaalo.

## KISS – Keep It Simple, Stupid

Sabse seedha solution jo kaam kare.

```ts
// ❌ Over-engineered
class NumberParityStrategyFactory { /* ... 40 lines ... */ }

// ✅ Simple
const isEven = (n: number) => n % 2 === 0;
console.log(isEven(4)); // true
```

## YAGNI – You Aren't Gonna Need It

"Shayad kal chahiye ho" – toh **kal** likhna. Aaj ka unused code bhi maintain karna padta hai, test karna padta hai, padhne waale ko confuse karta hai.

```ts
// ❌ "Future-proof" – koi use nahi karta
interface Exporter { toPdf(): void; toExcel(): void; toXml(): void; toYaml(): void; }

// ✅ Abhi sirf PDF chahiye
interface PdfExporter { toPdf(): string; }
const report: PdfExporter = { toPdf: () => "pdf-bytes" };
console.log(report.toPdf()); // pdf-bytes
```

## Teeno ka balance

| Principle | Overuse ka nuksan |
|---|---|
| DRY | Galat cheezein jud jaati hain, ek change sab tod deta hai |
| KISS | Bahut simple = baad mein copy-paste |
| YAGNI | Zaroori extension points bhi chhoot jaate hain |

LLD interview mein: pehle simple design (KISS), phir interviewer jo extension pooche uske liye jagah banao (OCP) – sab kuch pehle se mat bana do (YAGNI).

## Silly doubts (koi sawaal chhota nahi hota)

::: details DRY aur SOLID clash karte hain?
Kabhi-kabhi. SRP bolta hai alag rakho, DRY bolta hai jodo. Faisla: kya ye do cheezein ek hi reason se badlengi? Haan → jodo. Nahi → alag rakho.
:::

::: details Interview mein YAGNI bolna safe hai?
Haan, bolo: 'Abhi ye requirement nahi hai, isliye simple rakha. Agar chahiye toh yahan Strategy laga sakte hain.' Isse maturity dikhti hai.
:::

::: details Copy-paste hamesha galat hai?
Nahi. Do baar chalta hai. Teesri baar abstraction socho.
:::

## Quick quiz

1. Tax rate 5 files mein hardcoded hai. Kaunsa principle toota?  
   **A.** KISS · **B.** DRY · **C.** YAGNI · **D.** LSP
2. Aaj zaroorat nahi par 'kal shayad' wala code?  
   **A.** DRY · **B.** KISS · **C.** YAGNI · **D.** OCP

::: details Answers (click to open)
1 → **B**  
2 → **C**
:::
