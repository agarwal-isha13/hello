# Iterator

<p class="lead">Behavioral pattern · collection par ek-ek karke chalo</p>

::: tip Ek line mein
Collection ke **andar ka structure chhupa ke**, uske items ek-ek karke access karne ka standard tareeka do.
:::

**Real-life:** TV remote ka 'next channel'. Tumhe nahi pata channels andar kaise stored hain – bas next dabao.

## Picture – UML class diagram

```mermaid
classDiagram
  class Iterable {
    <<interface>>
    +iterator() Iterator
  }
  class Iterator {
    <<interface>>
    +next() Result
  }
  class Playlist {
    -songs string[]
  }
  Iterable <|.. Playlist
  Playlist ..> Iterator : creates
```

## Code (TypeScript)

```ts
class Playlist implements Iterable<string> {
  private songs: string[] = [];
  add(...s: string[]) { this.songs.push(...s); return this; }

  // JS iterator protocol → for...of, spread, Array.from sab kaam karenge
  *[Symbol.iterator](): Iterator<string> {
    for (const s of this.songs) yield s;
  }

  *shuffled(seed = 1): Generator<string> {          // alag iteration order
    const copy = [...this.songs];
    for (let i = copy.length - 1; i > 0; i--) {
      seed = (seed * 9301 + 49297) % 233280;
      const j = Math.floor((seed / 233280) * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    yield* copy;
  }
}

const p = new Playlist().add("Kesariya", "Tum Hi Ho", "Ilahi");

for (const song of p) console.log("▶", song);
// ▶ Kesariya
// ▶ Tum Hi Ho
// ▶ Ilahi
console.log([...p].length);        // 3
console.log([...p.shuffled(7)]);   // same 3 songs, different order
```

### Lazy iterator – infinite IDs

```ts
function* idGenerator(prefix: string) {
  let n = 1;
  while (true) yield `${prefix}-${n++}`;
}

const ids = idGenerator("ORD");
console.log(ids.next().value, ids.next().value); // ORD-1 ORD-2
```

## Kab use karein, kab nahi

| ✅ Use when | ❌ Avoid when |
|---|---|
| Custom collection (tree, playlist, paginated API) ko for...of se chalana | Plain array hai – already iterable |
| Lazy / infinite sequences | – |
| Alag traversal orders | – |

## Real world mein kahan dikhta hai

- JS `for...of`, `Symbol.iterator`, generators
- Async iterators: `for await (const chunk of stream)`
- Paginated API clients (`for await (const page of client.list())`)
- Map/Set iteration

## Silly doubts (koi sawaal chhota nahi hota)

::: details Generator function (function*) kya hai?
Ek function jo `yield` par ruk sakta hai aur baad mein wahi se continue. Iterator banane ka sabse aasaan tareeka.
:::

::: details Iterator ka fayda array return karne se?
Lazy: items tabhi bante hain jab maange jaayein. Lakhon items ya infinite sequence ke liye memory bachti hai.
:::

## Interview questions

1. **JS iterator protocol?**  
   An object with next() returning {value, done}; an iterable has [Symbol.iterator]() returning such an iterator.

## Quick quiz

1. for...of kis cheez par chalta hai?  
   **A.** Har object · **B.** Iterable (Symbol.iterator wala) · **C.** Sirf arrays · **D.** Sirf strings
2. Generator ka main fayda?  
   **A.** Fast math · **B.** Lazy values on demand · **C.** Security · **D.** Types

::: details Answers (click to open)
1 → **B**  
2 → **B**
:::
