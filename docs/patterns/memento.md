# Memento

<p class="lead">Behavioral pattern · state ka snapshot – baad mein restore</p>

::: tip Ek line mein
Object ki **state ka snapshot** lo (bina uske private details bahar dikhaaye), taaki baad mein usi state par wapas ja sako.
:::

**Real-life:** Game ka 'Save point'. Level haar gayi? Last save se shuru. Game state andar kaise stored hai, tumhe nahi pata.

## Picture – UML class diagram

```mermaid
classDiagram
  class EditorState {
    <<memento>>
    +content string
    +cursor number
  }
  class Editor {
    -content string
    -cursor number
    +save() EditorState
    +restore(m EditorState) void
  }
  class Caretaker {
    -history EditorState[]
    +backup() void
    +undo() void
  }
  Editor ..> EditorState : creates
  Caretaker o-- EditorState
  Caretaker --> Editor
```

## Code (TypeScript)

```ts
class EditorState {                              // memento – immutable snapshot
  constructor(readonly content: string, readonly cursor: number) {}
}

class Editor {                                   // originator
  private content = "";
  private cursor = 0;

  type(text: string) { this.content += text; this.cursor = this.content.length; }
  show() { return `${this.content}|  (cursor ${this.cursor})`; }

  save() { return new EditorState(this.content, this.cursor); }
  restore(m: EditorState) { this.content = m.content; this.cursor = m.cursor; }
}

class Caretaker {                                // keeps snapshots, never reads them
  private history: EditorState[] = [];
  constructor(private editor: Editor) {}
  backup() { this.history.push(this.editor.save()); }
  undo() { const m = this.history.pop(); if (m) this.editor.restore(m); }
}

const ed = new Editor();
const care = new Caretaker(ed);

ed.type("Hello");
care.backup();
ed.type(" World");
care.backup();
ed.type("!!!");
console.log(ed.show());   // Hello World!!!|  (cursor 14)
care.undo();
console.log(ed.show());   // Hello World|  (cursor 11)
care.undo();
console.log(ed.show());   // Hello|  (cursor 5)
```

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Undo / restore / checkpoints | State bahut badi hai aur baar-baar snapshot = memory bhar jaayegi |
| Transaction rollback (try, fail, restore) | Sirf 1–2 fields – seedha purani value rakh lo |

## Real world mein kahan dikhta hai

- Ctrl+Z in editors, form drafts
- Redux DevTools time-travel (har state ek snapshot)
- Game save points
- Database savepoints

## Silly doubts (koi sawaal chhota nahi hota)

::: details Memento aur Command dono undo dete hain – fark?
Command har action ka **inverse** jaanta hai. Memento poori **state ki copy** rakhta hai. Command memory-friendly, Memento simple.
:::

::: details Caretaker snapshot ke andar dekh sakta hai?
Nahi dekhna chahiye. Wo sirf rakhta hai aur wapas deta hai – encapsulation bani rehti hai.
:::

## Interview questions

1. **Memento ke teen roles?**  
   Originator (creates/restores), Memento (snapshot), Caretaker (stores history).

## Quick quiz

1. Snapshot store kaun karta hai?  
   **A.** Originator · **B.** Caretaker · **C.** Memento · **D.** Client only
2. Memento kaisa hona chahiye?  
   **A.** Mutable · **B.** Immutable · **C.** Global · **D.** Abstract

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
