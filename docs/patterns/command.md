# Command

<p class="lead">Behavioral pattern · request ko object bana do</p>

::: tip Ek line mein
Ek action/request ko **object** bana do – taaki use queue kar sako, log kar sako, baad mein chala sako, aur **undo** kar sako.
:::

**Real-life:** Restaurant order slip. Waiter order (command) likh ke kitchen ko deta hai. Slip queue mein lagti hai, cancel ho sakti hai, record rehta hai.

## Picture – UML class diagram

```mermaid
classDiagram
  class Command {
    <<interface>>
    +execute() void
    +undo() void
  }
  class TypeCommand
  class DeleteCommand
  class Editor {
    +text string
  }
  class History {
    -done Command[]
    +run(c Command) void
    +undo() void
  }
  Command <|.. TypeCommand
  Command <|.. DeleteCommand
  TypeCommand --> Editor
  DeleteCommand --> Editor
  History o-- Command
```

## Code (TypeScript)

```ts
interface Command {
  execute(): void;
  undo(): void;
}

class Editor { text = ""; }

class TypeCommand implements Command {
  constructor(private ed: Editor, private chars: string) {}
  execute() { this.ed.text += this.chars; }
  undo() { this.ed.text = this.ed.text.slice(0, -this.chars.length); }
}

class DeleteLastCommand implements Command {
  private removed = "";
  constructor(private ed: Editor, private n: number) {}
  execute() {
    this.removed = this.ed.text.slice(-this.n);
    this.ed.text = this.ed.text.slice(0, -this.n);
  }
  undo() { this.ed.text += this.removed; }
}

class History {
  private done: Command[] = [];
  private undone: Command[] = [];
  run(c: Command) { c.execute(); this.done.push(c); this.undone = []; }
  undo() { const c = this.done.pop(); if (c) { c.undo(); this.undone.push(c); } }
  redo() { const c = this.undone.pop(); if (c) { c.execute(); this.done.push(c); } }
}

const ed = new Editor();
const h = new History();
h.run(new TypeCommand(ed, "Hello"));
h.run(new TypeCommand(ed, " World"));
console.log(ed.text);          // Hello World
h.run(new DeleteLastCommand(ed, 5));
console.log(ed.text);          // Hello
h.undo();
console.log(ed.text);          // Hello World
h.undo();
console.log(ed.text);          // Hello
h.redo();
console.log(ed.text);          // Hello World
```

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Undo/redo | Simple direct calls jahan undo/queue/log ki zaroorat nahi |
| Actions ko queue/schedule/retry karna | – |
| Har action ka audit log | – |
| UI buttons/shortcuts ko actions se decouple karna | – |

## Real world mein kahan dikhta hai

- Text editors, Figma undo stack
- Redux actions (`{type: 'ADD_TODO'}`) – command objects!
- Job queues (BullMQ jobs)
- CLI commands, VS Code command palette

## Silly doubts (koi sawaal chhota nahi hota)

::: details Redux action command hai?
Haan, ek tarah se: action object request ko represent karta hai, reducer use execute karta hai. Undo ke liye redux-undo history rakhta hai.
:::

::: details Undo ke liye kya store karna padta hai?
Jitna wapas laane ke liye chahiye: purani value (DeleteLastCommand ka `removed`), ya inverse operation.
:::

::: details Naya command run hone par redo stack kyun khaali?
Kyunki history ki branch badal gayi – purane 'undone' actions ab valid nahi.
:::

## Interview questions

1. **Undo/redo kaise design karoge?**  
   Command pattern with execute/undo, two stacks (done, undone); new command clears redo stack.

## Quick quiz

1. Undo/redo ke liye best pattern?  
   **A.** Observer · **B.** Command · **C.** Facade · **D.** Singleton
2. Command object kya represent karta hai?  
   **A.** Ek class · **B.** Ek request/action · **C.** Ek database · **D.** Ek UI

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
