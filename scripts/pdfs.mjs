// Makes one large-print PDF per section into docs/public/pdfs/.
// Usage:  npm run docs:build  &&  npm run pdfs
// Needs Google Chrome installed (or set CHROME_PATH to any Chrome/Chromium executable).
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { PDFDocument } from "pdf-lib";

const ROOT = process.cwd();
const BASE = process.env.BASE ?? "/lld-handbook/";
const PORT = 4321;
const OUT = join(ROOT, "docs", "public", "pdfs");
mkdirSync(OUT, { recursive: true });

const sidebar = JSON.parse(readFileSync(join(ROOT, "docs", ".vitepress", "sidebar.json"), "utf8"));
const links = (items, out = []) => {
  for (const it of items) { if (it.link) out.push({ text: it.text, link: it.link }); if (it.items) links(it.items, out); }
  return out;
};
export const fileName = text => {
  const [num, name] = text.split("·").map(s => s.trim());
  return `${num.padStart(2, "0")}-${name.toLowerCase().replaceAll(" ", "-").replaceAll("/", "")}.pdf`;
};

const server = spawn("npx", ["vitepress", "preview", "docs", "--port", String(PORT)], { stdio: "ignore", shell: process.platform === "win32" });
await new Promise(r => setTimeout(r, 4000));

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1100, height: 1400 } });

try {
  for (const section of sidebar) {
    if (/^1[12] ·/.test(section.text)) continue;               // doubts bank & revision are already summaries
    const merged = await PDFDocument.create();
    for (const p of links(section.items)) {
      await page.goto(`http://localhost:${PORT}${BASE}${p.link.replace(/^\//, "")}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(800);                             // let diagrams render
      await page.evaluate(() => document.querySelectorAll("details").forEach(d => (d.open = true)));
      await page.emulateMedia({ media: "print" });
      const bytes = await page.pdf({
        format: "A4", printBackground: true, displayHeaderFooter: true,
        headerTemplate: "<span></span>",
        footerTemplate: `<div style="width:100%;font-size:9px;padding:0 14mm;display:flex;justify-content:space-between;font-family:sans-serif"><span>${section.text} – ${p.text}</span><span class="pageNumber"></span></div>`,
        margin: { top: "14mm", bottom: "16mm", left: "14mm", right: "14mm" },
      });
      await page.emulateMedia({ media: "screen" });
      const doc = await PDFDocument.load(bytes);
      (await merged.copyPages(doc, doc.getPageIndices())).forEach(pg => merged.addPage(pg));
    }
    const name = fileName(section.text);
    writeFileSync(join(OUT, name), await merged.save());
    console.log(`✓ ${name} (${merged.getPageCount()} pages)`);
  }
} finally {
  await browser.close();
  server.kill();
}
