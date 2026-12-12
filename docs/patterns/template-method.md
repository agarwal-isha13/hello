# Template Method

<p class="lead">Behavioral pattern · fixed steps, kuch steps customizable</p>

::: tip Ek line mein
Algorithm ka **skeleton (steps ka order)** base class mein fixed rakho, aur kuch steps subclasses ko likhne do.
:::

**Real-life:** Chai banana: paani ubaalo → patti daalo → (doodh/no doodh – custom) → chhaano → serve. Order fixed, ek-do steps alag.

## Picture – UML class diagram

```mermaid
classDiagram
  class DataExporter {
    <<abstract>>
    +export() string
    #fetch()* object[]
    #format(rows)* string
    #header() string
  }
  class CsvExporter
  class JsonExporter
  DataExporter <|-- CsvExporter
  DataExporter <|-- JsonExporter
```

## Code (TypeScript)

```ts
type Row = { name: string; score: number };

abstract class DataExporter {
  // template method – order fixed, subclasses can't change it
  export(): string {
    const rows = this.fetch();
    const valid = rows.filter(r => r.score >= 0);      // common step
    return this.header() + this.format(valid);
  }

  protected header(): string { return ""; }            // hook: optional override
  protected abstract fetch(): Row[];                   // required step
  protected abstract format(rows: Row[]): string;      // required step
}

class CsvExporter extends DataExporter {
  protected header() { return "name,score\n"; }
  protected fetch() { return [{ name: "Isha", score: 92 }, { name: "Bad", score: -1 }]; }
  protected format(rows: Row[]) { return rows.map(r => `${r.name},${r.score}`).join("\n"); }
}

class JsonExporter extends DataExporter {
  protected fetch() { return [{ name: "Riya", score: 88 }]; }
  protected format(rows: Row[]) { return JSON.stringify(rows); }
}

console.log(new CsvExporter().export());
// name,score
// Isha,92
console.log(new JsonExporter().export());
// [{"name":"Riya","score":88}]
```

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Kai classes mein same process, sirf kuch steps alag | Steps ka order bhi badalna hai – Strategy/composition better |
| Framework jo user ko 'hooks' deta hai | Inheritance se bachna hai |

## Real world mein kahan dikhta hai

- React class lifecycle (componentDidMount hooks)
- Test frameworks: beforeEach → test → afterEach
- NestJS / Express request lifecycle
- Abstract classes page ka ReportGenerator

## Silly doubts (koi sawaal chhota nahi hota)

::: details Template Method aur Strategy?
Template = inheritance, steps ka skeleton fixed. Strategy = composition, poora algorithm swap. Modern code Strategy prefer karta hai.
:::

::: details Hook method kya hai?
Base class mein default (khaali ya simple) implementation wala method jise child optional override kare – yahan `header()`.
:::

## Interview questions

1. **Template Method kya hai?**  
   Defines the skeleton of an algorithm in a base class and lets subclasses override specific steps without changing the structure.

## Quick quiz

1. Template Method kis cheez par based hai?  
   **A.** Composition · **B.** Inheritance · **C.** Proxy · **D.** Closure
2. Steps ka order kaun decide karta hai?  
   **A.** Subclass · **B.** Base class template method · **C.** Client · **D.** Random

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
