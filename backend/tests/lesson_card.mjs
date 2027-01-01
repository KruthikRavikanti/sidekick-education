// Opens a lesson page and measures a number turn's card in the same instant it opens, before the player has had a frame to fit it.
// Usage: node lesson_card.mjs <page.html>
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.route("https://lesson.test/*", (route) => route.fulfill({ contentType: "text/html", body: readFileSync(process.argv[2], "utf8") }));
await page.goto("https://lesson.test/page?fast=1");
await page.waitForTimeout(300);
await page.evaluate(() => { void start(S.L.parts.length - 1); });
await page.waitForFunction(() => S.turn && S.turn.type === "number");
console.log(JSON.stringify(await page.evaluate(() => {
  cardShow(S.turn);
  const q = document.querySelector("#card .q"), help = q.querySelector(".how");
  const said = help ? help.textContent : "";
  const fits = __bot.fits();
  return { help: said, fits, after: document.querySelector("#card .q").innerText.trim() };
})));
await browser.close();
