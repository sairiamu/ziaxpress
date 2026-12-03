import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";

const viewports = [
  { width: 1920, height: 1080, dpr: 1, name: "1920x1080 @DPR1" },
  { width: 1536, height: 864, dpr: 1.25, name: "1536x864 @DPR1.25" },
  { width: 1280, height: 720, dpr: 1.5, name: "1280x720 @DPR1.5" },
  { width: 1366, height: 768, dpr: 1, name: "1366x768 @DPR1" },
  { width: 1024, height: 768, dpr: 1, name: "1024x768 @DPR1" },
  { width: 360, height: 640, dpr: 2, name: "360x640 @DPR2" },
];

async function run() {
  console.log("Starting Next.js dev server for UI measurement...");
  const server = spawn("pnpm", ["dev"], { shell: true, stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 6000)); // wait for server to start

  const browser = await chromium.launch({ headless: true });

  for (const vp of viewports) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: vp.dpr,
    });
    const page = await context.newPage();
    try {
      await page.goto("http://localhost:3000/en/dev/seller/dashboard", { timeout: 20000 });
      await page.waitForLoadState("networkidle");

      const metrics = await page.evaluate(() => {
        const docEl = document.documentElement;
        const scrollHeight = docEl.scrollHeight;
        const clientHeight = docEl.clientHeight;

        const sidebar = document.querySelector("aside");
        const main = document.querySelector("main");
        const sidebarHeight = sidebar ? sidebar.getBoundingClientRect().height : 0;
        const mainHeight = main ? main.getBoundingClientRect().height : 0;
        const sidebarWidth = sidebar ? sidebar.getBoundingClientRect().width : 0;

        const shellContainer = document.querySelector("div[class*='bg-bg-page']") || document.body;
        const statCard = document.querySelector("div[class*='elevation-raised']") || document.querySelector("div");
        const tableWrapper = document.querySelector("table")?.parentElement;
        const searchInput = document.querySelector("input[type='search']");
        const button = document.querySelector("button");
        const badge = document.querySelector("div[class*='badge']") || document.querySelector("span[class*='badge']") || document.querySelector("[class*='rounded-full']");

        const h1 = document.querySelector("h1") || document.querySelector("header h2");
        const subtitle = document.querySelector("p[class*='muted']") || document.querySelector("p");
        const statNum = document.querySelector(".text-2xl") || document.querySelector("[class*='font-bold']");
        const th = document.querySelector("th");
        const td = document.querySelector("td");
        const navLabel = document.querySelector("nav span") || document.querySelector("aside span");

        const getStyle = (el, prop) => (el ? window.getComputedStyle(el).getPropertyValue(prop) : "");
        const getBox = (el) => (el ? { width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height } : { width: 0, height: 0 });

        const ths = Array.from(document.querySelectorAll("th"))
          .map((th) => th.textContent?.trim())
          .filter(Boolean);

        return {
          scrollHeight,
          clientHeight,
          scrollsMatch: scrollHeight === clientHeight,
          sidebarHeight,
          mainHeight,
          heightsMatch: Math.abs(sidebarHeight - mainHeight) < 2,
          sidebarWidth,
          shellRadius: getStyle(shellContainer, "border-radius"),
          sidebarRadius: getStyle(sidebar, "border-radius"),
          statCardRadius: getStyle(statCard, "border-radius"),
          tableWrapperRadius: getStyle(tableWrapper, "border-radius"),
          searchInputRadius: getStyle(searchInput, "border-radius"),
          buttonRadius: getStyle(button, "border-radius"),
          badgeRadius: getStyle(badge, "border-radius"),
          h1Size: getStyle(h1, "font-size"),
          subtitleSize: getStyle(subtitle, "font-size"),
          statNumSize: getStyle(statNum, "font-size"),
          thSize: getStyle(th, "font-size"),
          tdSize: getStyle(td, "font-size"),
          badgeSize: getStyle(badge, "font-size"),
          searchInputSize: getStyle(searchInput, "font-size"),
          navLabelSize: getStyle(navLabel, "font-size"),
          searchBox: getBox(searchInput),
          ths,
          navLabelsVisible: sidebarWidth > 100,
        };
      });

      console.log(`\n=== Viewport: ${vp.name} ===`);
      console.table(metrics);
    } catch (e) {
      console.error(`Error at ${vp.name}:`, e.message);
    }
    await context.close();
  }

  await browser.close();
  server.kill();
  process.exit(0);
}

run();
