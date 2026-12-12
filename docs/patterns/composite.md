# Composite

<p class="lead">Structural pattern · tree – ek aur group ko ek jaisa treat karo</p>

::: tip Ek line mein
Objects ko **tree** mein rakho, aur akele item (leaf) aur group (composite) dono ko **same interface** se treat karo.
:::

**Real-life:** Computer folders: file ka size bhi pooch sakte ho, folder ka bhi. Folder ka size = andar ki sab files + sub-folders ka size.

## Picture – UML class diagram

```mermaid
classDiagram
  class FsNode {
    <<interface>>
    +name string
    +size() number
    +print(indent string) string
  }
  class File {
    -bytes number
  }
  class Folder {
    -children FsNode[]
    +add(n FsNode) Folder
  }
  FsNode <|.. File
  FsNode <|.. Folder
  Folder o-- FsNode : children
```

## Flow – runtime par kya hota hai

```mermaid
flowchart TD
  R["Folder: src (size = sum)"] --> A["File: index.ts 4"]
  R --> B["Folder: utils"]
  B --> C["File: date.ts 2"]
  B --> D["File: math.ts 3"]
```

## Code (TypeScript)

```ts
interface FsNode {
  name: string;
  size(): number;
  print(indent?: string): string;
}

class File implements FsNode {
  constructor(public name: string, private kb: number) {}
  size() { return this.kb; }
  print(indent = "") { return `${indent}📄 ${this.name} (${this.kb}kb)`; }
}

class Folder implements FsNode {
  private children: FsNode[] = [];
  constructor(public name: string) {}

  add(...nodes: FsNode[]) { this.children.push(...nodes); return this; }

  size(): number {
    return this.children.reduce((sum, c) => sum + c.size(), 0);  // recursion
  }

  print(indent = ""): string {
    return [`${indent}📁 ${this.name} (${this.size()}kb)`,
            ...this.children.map(c => c.print(indent + "  "))].join("\n");
  }
}

const src = new Folder("src").add(
  new File("index.ts", 4),
  new Folder("utils").add(new File("date.ts", 2), new File("math.ts", 3)),
);

console.log(src.print());
// 📁 src (9kb)
//   📄 index.ts (4kb)
//   📁 utils (5kb)
//     📄 date.ts (2kb)
//     📄 math.ts (3kb)
```

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Data naturally tree hai: folders, menus, org chart, UI tree, expression | Data flat hai |
| Client ko single vs group ka fark nahi karna | Leaf aur group ke operations bahut alag hain |

## Real world mein kahan dikhta hai

- DOM tree / React component tree
- Nested menus & categories
- File systems
- Org charts – manager ki team ka total salary

## Silly doubts (koi sawaal chhota nahi hota)

::: details Leaf par add() method ho ya nahi?
Do styles: transparent (interface mein add, leaf throw kare) vs safe (sirf Folder mein add). TS mein safe style better – compiler galat use rok deta hai.
:::

::: details Bahut deep tree mein recursion stack overflow?
Normal UI/file trees ke liye nahi. Bahut deep (10k+) ho toh iterative traversal (stack/queue) use karo.
:::

## Interview questions

1. **Composite ka real example?**  
   File system where both files and folders implement size(); a folder sums its children recursively.

## Quick quiz

1. Composite mein leaf aur group ka interface?  
   **A.** Alag · **B.** Same · **C.** Group ka koi nahi · **D.** Leaf ka koi nahi
2. Folder.size() kaise calculate hota hai?  
   **A.** Fixed · **B.** Children ke size() ka sum (recursion) · **C.** Random · **D.** Cache

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
