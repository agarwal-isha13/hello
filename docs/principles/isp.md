# I – Interface Segregation

## Meaning

**Kisi class ko aise methods implement karne par majboor mat karo jo uske kaam ke nahi hain.** Ek mota interface nahi, kai chhote focused interfaces.

Real-life: Restaurant menu. Vegetarian customer ko 20 pages ka non-veg menu padhne par majboor mat karo – alag veg menu do.

## Flowchart

<div class="diagram">
<div class="row"><div class="bx bad">«interface» Machine<br><small>print() · scan() · fax()</small><br><small>BasicPrinter ko fax() bhi likhna padta ✗</small></div></div>
<div class="down">▼ split ▼</div>
<div class="row">
<div class="bx iface">«interface» Printer<br><small>print()</small></div>
<div class="bx iface">«interface» Scanner<br><small>scan()</small></div>
<div class="bx iface">«interface» Fax<br><small>fax()</small></div>
</div>
<div class="row">
<div class="bx good">BasicPrinter<br><small>implements Printer</small></div>
<div class="bx good">OfficeMachine<br><small>implements Printer, Scanner, Fax</small></div>
</div>
</div>

## Bad code

```ts
interface Machine {
  print(doc: string): void;
  scan(doc: string): void;
  fax(doc: string): void;
}

class BasicPrinter implements Machine {
  print(doc: string) { console.log(`Printing ${doc}`); }
  scan(doc: string) { throw new Error("Not supported"); } // jhoothe methods
  fax(doc: string)  { throw new Error("Not supported"); } // (aur LSP bhi tootta hai)
}
```

## Good code

```ts
interface Printer { print(doc: string): void; }
interface Scanner { scan(doc: string): void; }
interface Fax     { fax(doc: string): void; }

class BasicPrinter implements Printer {
  print(doc: string) { console.log(`Printing ${doc}`); }
}

class OfficeMachine implements Printer, Scanner, Fax {
  print(doc: string) { console.log(`Printing ${doc}`); }
  scan(doc: string)  { console.log(`Scanning ${doc}`); }
  fax(doc: string)   { console.log(`Faxing ${doc}`); }
}

function printAll(printer: Printer, docs: string[]) {
  docs.forEach(d => printer.print(d)); // sirf jo chahiye wahi maanga
}

printAll(new BasicPrinter(), ["resume.pdf"]);  // Printing resume.pdf
printAll(new OfficeMachine(), ["notes.pdf"]);  // Printing notes.pdf
```

## Node.js scenario

`UserRepository` mein 25 methods, par report service ko sirf `findActiveUsers()` chahiye. Report service ke liye chhota interface `ActiveUserReader` banao. Test mein mock bhi sirf ek method ka banana padega.

> **Signal:** Kisi class mein methods sirf `throw new Error("Not supported")` ya khaali `{}` hain – ISP toot raha hai.


## Silly doubts (koi sawaal chhota nahi hota)

::: details Bahut saare chhote interfaces confusing nahi honge?
Naam achhe rakho (Printer, Scanner) toh nahi. Ek class kai interfaces implement kar sakti hai.
:::

::: details ISP aur SRP same lagte hain?
SRP class ke baare mein hai, ISP us interface ke baare mein jo client dekhta hai.
:::
