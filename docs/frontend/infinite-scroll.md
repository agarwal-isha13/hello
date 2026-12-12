# Infinite scroll / feed

<p class="lead">Cursor pagination · IntersectionObserver · dedupe · virtualization</p>

::: tip Pehle khud try karo
Component ka **props API** aur **state** paper par likho, phir neeche se milao.
:::

## Problem

Instagram/Twitter jaisa feed: neeche scroll karte hi agla page load ho. Duplicate posts na aayein, ek time par ek hi request, error par retry button, end par "You're all caught up".

## Step 1 – Requirements

**Functional:**

- Load first page on mount
- Bottom ke paas pahuncho → next page (cursor-based)
- Ek time par ek request (no duplicate loads)
- Dedupe items by id
- Loading / error+retry / end states
- Pull-to-refresh (reset)

**Non-functional (frontend interviews mein yahi farak padta hai):**

- Smooth with 10k+ items (virtualization)
- Scroll position restore on back navigation
- Accessible (load more button fallback)

## Step 2 – Component API (props)

| Prop | Type | Kyun |
|---|---|---|
| `fetchPage` | `(cursor?: string) => Promise<{ items: T[]; next?: string }>` | Data source inject |
| `renderItem` | `(item: T) => ReactNode` | Generic list |
| `getId` | `(item: T) => string` | Dedupe key |

## Step 3 – State model

| State | Note |
|---|---|
| `items` | loaded so far (deduped) |
| `cursor` | next page token (`undefined` = start, `null` = end) |
| `status` | `idle` \| `loading` \| `error` \| `done` |

**Cursor vs offset:** offset (`?page=3`) mein naye post aane par items shift ho jaate hain → duplicates/miss. Cursor (`?after=post_123`) stable hai.

## Step 4 – Architecture

```mermaid
flowchart TD
  A["Sentinel div at bottom becomes visible"] --> B{"status is loading or done?"}
  B -- yes --> Z["ignore"]
  B -- no --> C["status = loading, fetchPage(cursor)"]
  C --> D{"success?"}
  D -- yes --> E["append new items (dedupe by id), cursor = next"]
  E --> F{"next exists?"}
  F -- no --> G["status = done"]
  F -- yes --> H["status = idle"]
  D -- no --> I["status = error → show Retry"]
```

## Step 5 – Core logic (framework-agnostic TypeScript)

Logic ko UI se alag rakho – test karna aasaan, aur React/Vue/Angular kahin bhi use ho sakta hai.

```ts
export interface Page<T> { items: T[]; next?: string; }
type Status = "idle" | "loading" | "error" | "done";

export class PaginatedLoader<T> {
  items: T[] = [];
  status: Status = "idle";
  private cursor: string | undefined;
  private seen = new Set<string>();

  constructor(private fetchPage: (cursor?: string) => Promise<Page<T>>, private getId: (t: T) => string) {}

  async loadMore(): Promise<void> {
    if (this.status === "loading" || this.status === "done") return;   // guard: one request at a time
    this.status = "loading";
    try {
      const page = await this.fetchPage(this.cursor);
      for (const it of page.items) {
        const id = this.getId(it);
        if (!this.seen.has(id)) { this.seen.add(id); this.items.push(it); }
      }
      this.cursor = page.next;
      this.status = page.next ? "idle" : "done";
    } catch {
      this.status = "error";                                           // UI shows Retry → loadMore()
    }
  }

  reset() { this.items = []; this.seen.clear(); this.cursor = undefined; this.status = "idle"; }
}

// ---------------- demo ----------------
interface Post { id: string; text: string; }
let failOnce = true;
const fakeApi = async (cursor?: string): Promise<Page<Post>> => {
  const start = cursor ? Number(cursor) : 0;
  if (start === 4 && failOnce) { failOnce = false; throw new Error("network"); }
  const ids = [start, start + 1, start + 2].filter(i => i < 7);
  // overlap: page boundary repeats one post (simulates new posts shifting the feed)
  const items = [...(start ? [{ id: `p${start - 1}`, text: "dup" }] : []), ...ids.map(i => ({ id: `p${i}`, text: `Post ${i}` }))];
  return { items, next: start + 2 < 6 ? String(start + 2) : undefined };
};

(async () => {
  const feed = new PaginatedLoader(fakeApi, p => p.id);
  await Promise.all([feed.loadMore(), feed.loadMore()]);   // double trigger → only one request
  console.log(feed.items.map(p => p.id), feed.status);      // [ 'p0', 'p1', 'p2' ] idle
  await feed.loadMore();
  console.log(feed.items.map(p => p.id));                   // [ 'p0', 'p1', 'p2', 'p3', 'p4' ]  (dup p1 skipped)
  await feed.loadMore();
  console.log(feed.status);                                 // error
  await feed.loadMore();                                    // retry
  await feed.loadMore();
  console.log(feed.items.map(p => p.id), feed.status);
  // [ 'p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6' ] done
})();
```

## Step 6 – React layer

```tsx
import { useCallback, useEffect, useReducer, useRef, useState, type ReactNode } from "react";

interface Page<T> { items: T[]; next?: string; }
declare class PaginatedLoader<T> {                         // from core above
  constructor(fetchPage: (cursor?: string) => Promise<Page<T>>, getId: (t: T) => string);
  items: T[]; status: "idle" | "loading" | "error" | "done";
  loadMore(): Promise<void>; reset(): void;
}

export function InfiniteList<T>({ fetchPage, getId, renderItem }: {
  fetchPage: (cursor?: string) => Promise<Page<T>>; getId: (t: T) => string; renderItem: (t: T) => ReactNode;
}) {
  const [loader] = useState(() => new PaginatedLoader(fetchPage, getId));
  const [, rerender] = useReducer((x: number) => x + 1, 0);
  const sentinel = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const p = loader.loadMore();
    rerender();                       // show "loading"
    await p;
    rerender();                       // show items / error / done
  }, [loader]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(entries => { if (entries[0].isIntersecting) void load(); },
                                        { rootMargin: "400px" });   // prefetch before reaching bottom
    io.observe(el);
    return () => io.disconnect();
  }, [load]);

  return (
    <section aria-busy={loader.status === "loading"}>
      <ul>{loader.items.map(it => <li key={getId(it)}>{renderItem(it)}</li>)}</ul>
      {loader.status === "error" && <button onClick={load}>Couldn't load. Retry</button>}
      {loader.status === "done" && <p>You're all caught up 🎉</p>}
      {loader.status !== "done" && <div ref={sentinel} style={{ height: 1 }} />}
      {loader.status === "idle" && <button onClick={load}>Load more</button>}
    </section>
  );
}
```

## Accessibility checklist

- [ ] 'Load more' button fallback (keyboard users, screen readers)
- [ ] `aria-busy` on list while loading
- [ ] Naye items aane par focus jump na kare
- [ ] Footer tak pahunchna possible ho (infinite scroll footer ko chhupata hai – UX issue)

## Performance

- IntersectionObserver (scroll event + getBoundingClientRect se sasta)
- `rootMargin` se prefetch – user ko spinner kam dikhe
- **Virtualization** (react-window / TanStack Virtual): sirf screen par dikh rahe ~20 items DOM mein
- Images lazy-load + fixed aspect ratio (layout shift nahi)
- Server: cursor-based API + caching

## Follow-up questions

::: details Virtualization kab zaroori?
Jab DOM nodes hazaron mein ho jaayein (scroll laggy). Sirf visible rows render, upar-neeche spacer.
:::

::: details Back button par scroll position?
Items + cursor ko cache (React Query / store) mein rakho; wapas aane par same list + `scrollTo` saved position.
:::

::: details Offset pagination mein duplicate kyun?
Page 1 load ke baad 2 naye post upar aaye – page 2 ka offset 2 items peeche shift – wahi items dobara.
:::

## Silly doubts (koi sawaal chhota nahi hota)

::: details useReducer se rerender trick kya hai?
Loader ek plain class hai; React ko batane ke liye ki kuch badla, ek counter badhate hain. Production mein useSyncExternalStore ya React Query (`useInfiniteQuery`).
:::

::: details React Query ke saath kaise?
`useInfiniteQuery({ queryFn: ({pageParam}) => fetchPage(pageParam), getNextPageParam: last => last.next })` – yahi logic built-in.
:::
