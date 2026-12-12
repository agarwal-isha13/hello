# In-memory File System

<p class="lead">Hard · Patterns: Composite, Iterator, Path parsing</p>

::: tip Pehle khud try karo
45 minute ka timer lagao. Requirements padh ke khud diagram aur code banao, phir neeche se milao.
:::

## Problem

Unix-jaisa in-memory file system: `mkdir -p`, `ls`, `addContent` / `readFile`, `rm`, `mv`, `find` by name, size of directory.

## Step 1 – Requirements

**Functional (must have):**

- Absolute paths `/a/b/c.txt`
- mkdir (create parents)
- ls: dir → sorted children; file → its name
- Write/append & read file
- Delete file/dir (dir recursive with flag)
- Move/rename
- Size: file bytes, dir = sum
- Find files by pattern

**Out of scope (bol do):**

- Permissions, symlinks (extension)
- Persistence

**Clarifying questions (aur hamara assumption):**

| Question | Assumption |
|---|---|
| Relative paths / cwd? | Absolute only |
| rm non-empty dir? | Only with recursive=true |

## Step 2 – Entities

| Class / type | Responsibility |
|---|---|
| `FsNode (abstract)` | name, parent, size() |
| `File` | content |
| `Directory` | children Map; size = sum |
| `FileSystem` | resolve(path), mkdir, ls, write, read, rm, mv, find |

## Step 3 – Class diagram

```mermaid
classDiagram
  class FileSystem {
    -root Directory
    +mkdir(path) void
    +ls(path) string[]
    +write(path, text, append) void
    +read(path) string
    +rm(path, recursive) void
    +mv(from, to) void
    +find(dir, pattern) string[]
  }
  class FsNode {
    <<abstract>>
    +name string
    +parent Directory
    +size()* number
    +path() string
  }
  class File {
    -content string
  }
  class Directory {
    -children Map
    +child(name) FsNode
  }
  FsNode <|-- File
  FsNode <|-- Directory
  Directory o-- FsNode : children
  FileSystem *-- Directory : root
```

## Step 4 & 5 – Code (TypeScript)

```ts
abstract class FsNode {
  constructor(public name: string, public parent: Directory | null) {}
  abstract size(): number;
  path(): string { return this.parent ? `${this.parent.parent ? this.parent.path() : ""}/${this.name}` : "/"; }
}

class File extends FsNode {
  content = "";
  size() { return new TextEncoder().encode(this.content).length; }
}

class Directory extends FsNode {
  readonly children = new Map<string, FsNode>();
  size(): number { return [...this.children.values()].reduce((s, c) => s + c.size(), 0); }  // Composite
  *walk(): Generator<FsNode> {                                                            // Iterator
    for (const c of this.children.values()) { yield c; if (c instanceof Directory) yield* c.walk(); }
  }
}

class FileSystem {
  private root = new Directory("", null);

  private parts(path: string) {
    if (!path.startsWith("/")) throw new Error("Absolute path required");
    return path.split("/").filter(Boolean);
  }

  private resolve(path: string): FsNode {
    let node: FsNode = this.root;
    for (const p of this.parts(path)) {
      if (!(node instanceof Directory)) throw new Error(`${node.name} is not a directory`);
      const next = node.children.get(p);
      if (!next) throw new Error(`No such file or directory: ${path}`);
      node = next;
    }
    return node;
  }

  mkdir(path: string): Directory {
    let dir = this.root;
    for (const p of this.parts(path)) {
      let next = dir.children.get(p);
      if (!next) { next = new Directory(p, dir); dir.children.set(p, next); }
      if (!(next instanceof Directory)) throw new Error(`${p} is a file`);
      dir = next;
    }
    return dir;
  }

  ls(path: string): string[] {
    const n = this.resolve(path);
    return n instanceof Directory ? [...n.children.keys()].sort() : [n.name];
  }

  write(path: string, text: string, append = false) {
    const parts = this.parts(path);
    const name = parts.pop()!;
    const dir = this.mkdir("/" + parts.join("/"));
    let f = dir.children.get(name);
    if (f instanceof Directory) throw new Error(`${name} is a directory`);
    if (!f) { f = new File(name, dir); dir.children.set(name, f); }
    (f as File).content = append ? (f as File).content + text : text;
  }

  read(path: string): string {
    const n = this.resolve(path);
    if (!(n instanceof File)) throw new Error("Is a directory");
    return n.content;
  }

  rm(path: string, recursive = false) {
    const n = this.resolve(path);
    if (!n.parent) throw new Error("Cannot remove root");
    if (n instanceof Directory && n.children.size && !recursive) throw new Error("Directory not empty");
    n.parent.children.delete(n.name);
  }

  mv(from: string, to: string) {
    const n = this.resolve(from);
    const parts = this.parts(to);
    const newName = parts.pop()!;
    const dest = this.mkdir("/" + parts.join("/"));
    if (dest.children.has(newName)) throw new Error("Target exists");
    for (let d: Directory | null = dest; d; d = d.parent) if (d === n) throw new Error("Cannot move into itself");
    n.parent!.children.delete(n.name);
    n.name = newName; n.parent = dest;
    dest.children.set(newName, n);
  }

  find(dirPath: string, pattern: RegExp): string[] {
    const d = this.resolve(dirPath);
    if (!(d instanceof Directory)) return [];
    return [...d.walk()].filter(n => n instanceof File && pattern.test(n.name)).map(n => n.path());
  }

  du(path: string) { return this.resolve(path).size(); }
}

// ---------------- demo ----------------
const fs = new FileSystem();
fs.mkdir("/home/isha/notes");
fs.write("/home/isha/notes/oop.md", "# OOP");
fs.write("/home/isha/notes/solid.md", "# SOLID");
fs.write("/home/isha/todo.txt", "revise", false);
fs.write("/home/isha/todo.txt", " patterns", true);

console.log(fs.ls("/home/isha"));              // [ 'notes', 'todo.txt' ]
console.log(fs.read("/home/isha/todo.txt"));   // revise patterns
console.log(fs.du("/home/isha"));              // 5 + 7 + 15 = 27
console.log(fs.find("/", /\.md$/));            // [ '/home/isha/notes/oop.md', '/home/isha/notes/solid.md' ]
fs.mv("/home/isha/notes", "/home/isha/lld");
console.log(fs.ls("/home/isha/lld"));          // [ 'oop.md', 'solid.md' ]
try { fs.rm("/home/isha/lld"); } catch (e) { console.log((e as Error).message); }  // Directory not empty
fs.rm("/home/isha/lld", true);
try { fs.read("/home/isha/lld/oop.md"); } catch (e) { console.log((e as Error).message); }
// No such file or directory: /home/isha/lld/oop.md
```

## Code walkthrough

1. File aur Directory dono FsNode – Composite: `size()` directory par recursive sum.
2. `walk()` generator – poore tree par lazy iteration (Iterator pattern) – find isi par bana.
3. `resolve` path ko step-by-step chalta hai; har galti par clear error.
4. `mv` mein cycle check – folder ko apne hi andar move nahi kar sakte.
5. Size bytes mein (TextEncoder) – Hindi/emoji characters ke liye bhi sahi.

## Patterns & principles used

| Where | What |
|---|---|
| File/Directory | Composite |
| walk() | Iterator |
| FileSystem | Facade over tree |

## Step 6 – Extensions (interviewer poochega)

| Ask | How the design handles it |
|---|---|
| Permissions | `mode` on FsNode + `AccessPolicy` check in resolve |
| Symlinks | New node type `Link` with target path; resolve follows (with loop limit) |
| cd / relative paths | Shell session with cwd; normalise `..` and `.` |
| Undo rm (trash) | Command pattern or move to /.trash |

## Follow-up questions

::: details Directory children Map kyun, array kyun nahi?
Name se O(1) lookup aur duplicate names automatically block.
:::

::: details Bahut bada tree mein du slow?
Size cache per directory; file change par parent chain update (dirty flag).
:::

::: details Tries jaisa hai?
Haan, path components par trie hi hai.
:::
