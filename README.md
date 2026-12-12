# LLD Handbook

A personal study website for **Low-Level Design**: JavaScript foundations, OOP, SOLID, design patterns and LLD interview problems. It's written in simple English with Hinglish notes, and every page has flowcharts, silly doubts and quizzes.

Built with [VitePress](https://vitepress.dev). Every page is a plain Markdown (`.md`) file, so editing a note is just editing text.

---

## 1. Run it on your computer

You need **Node.js 18 or newer** (check with `node -v`).

```bash
cd lld-handbook
npm install          # first time only
npm run docs:dev     # start the site
```

Open **http://localhost:5173/lld-handbook/** in your browser. When you save a `.md` file, the page refreshes by itself.

Other commands:

| Command | What it does |
|---|---|
| `npm run docs:dev` | Live site for studying / editing |
| `npm run docs:build` | Builds the final website into `docs/.vitepress/dist` |
| `npm run docs:preview` | Opens the built website to check it before pushing |
| `npm run revision` | Rebuilds the **Doubts bank** and **All flowcharts** pages (runs automatically with dev/build) |
| `npm run pdfs` | Makes one large-print PDF per section in `docs/public/pdfs/` (run after `docs:build`; needs Google Chrome) |

---

## 2. Put it online for free (GitHub Pages)

The repo must be **public** for free GitHub Pages.

1. On GitHub, create a **new empty public repo** named `lld-handbook`. Don't add a README or licence.
2. In this folder, run:

   ```bash
   git init
   git add .
   git commit -m "LLD Handbook – phase 1"
   git branch -M main
   git remote add origin https://github.com/<your-username>/lld-handbook.git
   git push -u origin main
   ```

3. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Open the **Actions** tab and wait for the green tick (about 1–2 minutes).
5. Your site is live at **https://&lt;your-username&gt;.github.io/lld-handbook/**

After that, any time you edit notes, run `git add . && git commit -m "notes" && git push`. The site updates by itself.

> Using a different repo name? Nothing to change for GitHub. The workflow picks up the name automatically. Only the local dev URL stays `/lld-handbook/`.

---

## 3. Folder structure

```
lld-handbook/
├─ docs/
│  ├─ index.md                 ← home page
│  ├─ start/                   ← 0 · Start here
│  ├─ js/                      ← 1 · JS foundations
│  ├─ oop/                     ← 2 · OOP
│  ├─ typescript/              ← 3 · TypeScript for LLD
│  ├─ principles/              ← 4 · SOLID & principles
│  ├─ uml/                     ← 5 · UML
│  ├─ patterns/                ← 6 · Design patterns
│  ├─ essentials/              ← 7 · LLD essentials
│  ├─ interview/               ← 8 · Interview method
│  ├─ problems/                ← 9 · LLD problems
│  ├─ frontend/                ← 10 · Frontend LLD
│  ├─ doubts/                  ← 11 · Doubts bank (auto-generated)
│  ├─ revision/                ← 12 · Revision (cheat sheet, flowcharts, PDFs)
│  ├─ public/                  ← images, favicon, pdfs/
│  └─ .vitepress/
│     ├─ config.mts            ← site settings
│     ├─ sidebar.json          ← left menu (add new pages here)
│     └─ theme/                ← font-size buttons, print button, styles
├─ scripts/                   ← revision.mjs (doubts + flowcharts), pdfs.mjs
├─ .github/workflows/deploy.yml ← auto-publish to GitHub Pages
└─ package.json
```

---

## 4. Add your own page

1. Create a file, e.g. `docs/oop/my-notes.md`.
2. Add it to the menu in `docs/.vitepress/sidebar.json`:

   ```json
   { "text": "My notes", "link": "/oop/my-notes" }
   ```

3. Use this page template:

   ````md
   # Topic name

   ## Flowchart – ek nazar mein

   ```mermaid
   flowchart TD
     A["Question?"] -- yes --> B["Answer"]
     A -- no --> C["Other answer"]
   ```

   ## Explanation
   Simple words + real-life example.

   ```js
   // code with output in comments
   ```

   ## Silly doubts (koi sawaal chhota nahi hota)

   ::: details Your doubt here?
   The answer here.
   :::

   ## Quick quiz
   1. Question? **A.** … · **B.** …

   ::: details Answers (click to open)
   1 → **B**
   :::
   ````

Your page's **Silly doubts** and its **first diagram** automatically appear in *11 · Doubts bank* and *12 · Revision → All flowcharts* – keep the heading exactly `## Silly doubts …` and use `::: details` blocks.

Handy Markdown extras: `::: tip`, `::: warning`, `::: danger`, `::: info` boxes and ```` ```mermaid ```` flowcharts.

---

## 5. Study features

- **A / A+ / A++** in the top bar makes text bigger. The site remembers your choice.
- **🖨 Print this page** prints in large black-on-white text, opens every doubt and answer first, and hides the menus. Choose A4, 100% scale, and turn "Background graphics" on.
- **Search** with `Ctrl + K`.
- **Dark mode** with the sun/moon switch.
