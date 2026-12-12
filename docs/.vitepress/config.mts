import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'
import sidebar from './sidebar.json'

// Repo name on GitHub. If your repo is called something else, change it here
// (or set the BASE env variable). For a custom domain / username.github.io repo use '/'.
const base = process.env.BASE ?? '/hello/'

export default withMermaid(
  defineConfig({
    base: '/hello/',
    lang: 'en-IN',
    title: 'LLD Handbook',
    description: 'Low-Level Design from zero to senior – JavaScript, OOP, SOLID, patterns, LLD problems. Simple English + Hinglish notes.',
    lastUpdated: true,
    cleanUrls: true,
    head: [['link', { rel: 'icon', href: `${base}favicon.svg` }]],
    markdown: { lineNumbers: false },
    // mermaid 11.x imports `fastdom` (CommonJS); pre-bundle it so the browser gets a default export.
    vite: {
      optimizeDeps: {
        include: ['fastdom', 'fastdom/extensions/fastdom-promised.js'],
      },
    },
    themeConfig: {
      logo: '/favicon.svg',
      nav: [
        { text: 'Start here', link: '/start/' },
        { text: 'OOP', link: '/oop/what-is-oop' },
        { text: 'SOLID', link: '/principles/solid' },
        { text: 'Roadmap', link: '/start/roadmap' },
      ],
      sidebar: sidebar as any,
      outline: { level: [2, 3], label: 'On this page' },
      search: { provider: 'local' },
      docFooter: { prev: '← Previous', next: 'Next →' },
      footer: { message: 'Made for daily study. Edit any .md file and push – the site updates itself.' },
    },
    mermaid: { theme: 'neutral', themeVariables: { fontSize: '18px' }, flowchart: { useMaxWidth: true, nodeSpacing: 40, rankSpacing: 50 } },
  })
)
