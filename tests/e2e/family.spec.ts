import { readFile } from "node:fs/promises";
import path from "node:path";
import { test, expect, type BrowserContext, type Locator, type Page } from "@playwright/test";
import type { LearningSkill } from "../../lib/learning-types";
import { searchSkills } from "../../lib/skill-search";
import { createFamily, mutate, PASSWORD, PIN } from "./helpers";

// What families see when something goes wrong, and how parents find their way around.
// Nothing here may ever show a family the browser's or the server's own words.
const RAW = /failed to fetch|unexpected token|not valid json|networkerror|load failed|\[object|undefined|\bnull\b|traceback|<html|[{}]/i;
const CONNECTION = "Sidekick couldn’t connect. Check your connection and try again.";
const PHOTO = path.join(process.cwd(), "fixtures/pages/math-worksheet.png");
// Playwright can only pass a file on to the server from inside a route when it was given as bytes.
const bytes = async (name: string) => ({ name, mimeType: "image/png", buffer: await readFile(path.join(process.cwd(), "fixtures/pages", name)) });

async function noRawWords(page: Page) {
  expect(await page.locator("body").innerText()).not.toMatch(RAW);
}

/** How readable an element's words are: the contrast of its text with whatever is painted behind it. */
async function contrast(words: Locator) {
  return words.evaluate((element) => {
    const parts = (color: string) => (color.match(/[\d.]+/g) ?? []).map(Number);
    const light = ([r, g, b]: number[]) => {
      const [x, y, z] = [r, g, b].map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * x + 0.7152 * y + 0.0722 * z;
    };
    let behind: Element | null = element;
    while (behind && (parts(getComputedStyle(behind).backgroundColor)[3] ?? 1) < 1) behind = behind.parentElement;
    const [a, b] = [light(parts(getComputedStyle(element).color)), light(behind ? parts(getComputedStyle(behind).backgroundColor) : [255, 255, 255])];
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  });
}

async function openParent(page: Page, context: BrowserContext, address = "/parent/unlock") {
  await mutate(context.request, "/api/session/picker");
  await page.goto(address);
  await page.getByLabel("Parent PIN", { exact: true }).fill(PIN);
  await page.getByRole("button", { name: "Enter parent mode", exact: true }).click();
  await expect(page.getByText("Parent mode", { exact: true })).toBeVisible();
}
const tab = (page: Page, name: string) => page.getByRole("navigation", { name: "Parent portal" }).getByRole("button", { name, exact: true });

async function goOffline(page: Page, context: BrowserContext) {
  await context.setOffline(true);
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(page.getByText("Reconnecting…", { exact: true })).toBeVisible();
}
async function comeBack(page: Page, context: BrowserContext) {
  await context.setOffline(false);
  await expect(page.locator(".reconnecting")).toHaveCount(0);
}

test("every message on the upload page and the PIN page can be read", async ({ page, context }) => {
  await createFamily(context);
  await page.goto("/kid/homework");
  const choose = page.getByLabel("Choose work image", { exact: true });
  const alert = page.getByRole("region", { name: "Upload work" }).getByRole("alert");
  const readable = async (words: string) => {
    await expect(alert).toContainText(words);
    for (const part of ["strong", "p"]) expect(await contrast(alert.locator(part)), `${part}: ${words}`).toBeGreaterThanOrEqual(4.5);
    await noRawWords(page);
  };
  await choose.setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hello") });
  await readable("Other file types can’t be read yet.");
  await choose.setInputFiles({ name: "big.png", mimeType: "image/png", buffer: Buffer.alloc(11 * 1024 * 1024) });
  await readable("too large");
  // The daily limit, in the server's own sentence.
  await page.route("**/api/extract", (route) =>
    route.fulfill({ status: 429, json: { error: { code: "daily_usage_limit", message: "Your family has reached today’s upload limit. Please try again tomorrow." } } }));
  await choose.setInputFiles(PHOTO);
  await page.getByRole("button", { name: "Read my work", exact: true }).click();
  await readable("today’s upload limit");
  // Something nobody planned for: the reply is a list, not a sentence.
  await page.unroute("**/api/extract");
  await page.route("**/api/extract", (route) =>
    route.fulfill({ status: 422, json: { detail: [{ loc: ["body", "file"], msg: "Field required" }], error: { code: "invalid", message: [{ msg: "Field required" }] } } }));
  await page.getByRole("button", { name: "Read my work", exact: true }).click();
  await readable("Please try again.");
  // No internet. The photo stays, so there is nothing to choose again.
  await context.setOffline(true);
  await page.getByRole("button", { name: "Read my work", exact: true }).click();
  await readable(CONNECTION);
  await expect(page.getByRole("img", { name: "Preview of your selected work" })).toBeVisible();
  await context.setOffline(false);

  await page.route("**/api/parent/gate", (route) => route.abort());
  await page.goto("/parent/unlock");
  const gate = page.locator(".pin-card .account-error");
  await expect(gate).toHaveText(CONNECTION);
  expect(await contrast(gate)).toBeGreaterThanOrEqual(4.5);
});

test("a chosen photo survives half a minute without internet, and the page says it is reconnecting", async ({ page, context }) => {
  test.setTimeout(90_000);
  await createFamily(context);
  await page.goto("/kid/homework");
  await page.getByLabel("Choose work image", { exact: true }).setInputFiles(PHOTO);
  const preview = page.getByRole("img", { name: "Preview of your selected work" });
  const source = await preview.getAttribute("src");
  await goOffline(page, context);
  // Leaving now would lose the photo to the browser's own "no internet" page.
  await page.getByRole("link", { name: /Alex’s home/ }).click();
  await expect(page.getByText("Still reconnecting. Try that again in a moment.", { exact: true })).toBeVisible();
  await page.waitForTimeout(30_000);
  await expect(preview).toHaveAttribute("src", source!);
  await comeBack(page, context);
  await expect(preview).toHaveAttribute("src", source!);
  await page.getByRole("button", { name: "Read my work", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Nice work, Alex.", exact: true })).toBeVisible();
});

for (const kind of ["lesson", "game"] as const)
  test(`a ${kind} goes on where it was when the connection drops`, async ({ page, context }) => {
    await createFamily(context);
    // A stand-in that counts taps: if it were loaded again, it would start from zero.
    const frame = `<!doctype html><button onclick="this.textContent = Number(this.textContent) + 1">0</button><script>setInterval(() => parent.postMessage({ sidekick: "kit", token: "t", type: "beat" }, "*"), 500)</script>`;
    const view = kind === "lesson"
      ? { id: "one", title: "Area", frameVersion: "kit", messageToken: "t", uploadId: null, practiceTestId: null }
      : { id: "one", kitVersion: "kit", messageToken: "t", targetSkill: { id: "s", name: "Area", subject: "math" }, game: { title: "Area" } };
    const base = kind === "lesson" ? "**/api/lessons/kid/one" : "**/api/games/kid/runs/one";
    await page.route(base, (route) => route.fulfill({ json: view }));
    await page.route(`${base}/frame`, (route) => route.fulfill({ contentType: "text/html", body: frame }));
    await page.goto(kind === "lesson" ? "/kid/lessons/one" : "/kid/games/one");
    const button = page.frameLocator("iframe.game-frame").getByRole("button");
    await button.click();
    await button.click();
    await expect(button).toHaveText("2");
    await goOffline(page, context);
    await page.waitForTimeout(6_000);
    await expect(button).toHaveText("2");
    await button.click();
    // It is finished while there is no connection, and that still counts once there is one again.
    let saved = 0;
    await page.route(`${base}/finish`, (route) => {
      saved += 1;
      return route.fulfill({ json: { ok: true } });
    });
    await page.frames().find((one) => one.parentFrame())!.evaluate(() => parent.postMessage({ sidekick: "kit", token: "t", type: "finish", result: {} }, "*"));
    await page.waitForTimeout(1_000);
    expect(saved).toBe(0);
    await comeBack(page, context);
    await expect.poll(() => saved).toBe(1);
    await expect(button).toHaveText("3");
    await expect(page.locator(".account-error")).toHaveCount(0);
  });

test("a page being read is picked up again after the connection drops or the page is closed", async ({ page, context }) => {
  test.setTimeout(90_000);
  await createFamily(context);
  const done = page.getByRole("heading", { name: "Nice work, Alex.", exact: true });
  let sent = 0;
  // The page reaches the server and is read, and the reply never makes it back.
  await page.route("**/api/extract", async (route) => {
    sent += 1;
    await route.fetch();
    await route.abort("connectionreset");
  });
  await page.goto("/kid/homework");
  await page.getByLabel("Choose work image", { exact: true }).setInputFiles(await bytes("math-worksheet.png"));
  await page.getByRole("button", { name: "Read my work", exact: true }).click();
  await expect(done).toBeVisible();
  expect(sent).toBe(1);

  // The same, and the phone closes the page before the reply. Opened again, it is the child's page and not a blank one.
  await page.unroute("**/api/extract");
  let arrived!: () => void;
  const read = new Promise<void>((resolve) => { arrived = resolve; });
  await page.route("**/api/extract", async (route) => {
    await route.fetch();
    arrived();
  });
  await page.goto("/kid/homework");
  await page.getByLabel("Choose work image", { exact: true }).setInputFiles(await bytes("ela-worksheet.png"));
  await page.getByRole("button", { name: "Read my work", exact: true }).click();
  await read;
  await page.reload();
  await expect(done).toBeVisible();
  await expect(page).toHaveURL(/\/kid\/homework\?upload=[0-9a-f]+$/);
});

test("a dropped check never signs anyone out, and a real log out still does", async ({ page, context }) => {
  await createFamily(context);
  await page.goto("/kid");
  await expect(page.getByRole("heading", { name: "Hey, Alex!" })).toBeVisible();
  // The server is restarting: the check gets the proxy's error page.
  await page.route("**/api/auth/session", (route) => route.fulfill({ status: 502, contentType: "text/html", body: "<html>bad gateway</html>" }));
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(page.getByText("Reconnecting…", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Hey, Alex!" })).toBeVisible();
  // With nothing on the screen yet, the whole page says so in plain words, and comes back by itself.
  await page.reload();
  await expect(page.getByRole("heading", { name: "Sidekick couldn’t connect.", exact: true })).toBeVisible();
  await noRawWords(page);
  await page.unroute("**/api/auth/session");
  await expect(page.getByRole("heading", { name: "Hey, Alex!" })).toBeVisible();
  expect((await mutate(context.request, "/api/auth/logout")).ok()).toBeTruthy();
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(page).toHaveURL(/\/login$/);
});

test("with no internet, every tap says what happened in plain words", async ({ page, context }) => {
  await createFamily(context);
  // The button is there only when there is a game behind it.
  await page.route("**/api/games/kid/practice", (route) => route.fulfill({ json: { enabled: true, items: [], next: true } }));
  await page.goto("/kid");
  await expect(page.getByRole("heading", { name: "Hey, Alex!" })).toBeVisible();
  await context.setOffline(true);
  await page.getByRole("button", { name: "Switch profile", exact: true }).click();
  await expect(page.getByRole("alert").filter({ hasText: CONNECTION })).toBeVisible();
  await page.getByRole("button", { name: "Play my next game", exact: true }).click();
  await expect(page.locator(".kid-next-status")).toHaveText(CONNECTION);
  await noRawWords(page);
  await comeBack(page, context);
  await page.goto("/kid/homework");
  await expect(page.getByRole("button", { name: "Switch profile", exact: true })).toBeVisible();
  await page.waitForLoadState("networkidle");
  await context.setOffline(true);
  await page.getByRole("button", { name: "Switch profile", exact: true }).click();
  await expect(page.getByRole("alert").filter({ hasText: CONNECTION })).toBeVisible();
  await comeBack(page, context);

  await mutate(context.request, "/api/session/picker");
  await page.goto("/profiles");
  await expect(page.getByRole("button", { name: /Alex/ })).toBeVisible();
  await context.setOffline(true);
  await page.getByRole("button", { name: /Alex/ }).click();
  await expect(page.getByRole("alert").filter({ hasText: CONNECTION })).toBeVisible();
  await comeBack(page, context);
  await page.goto("/parent/unlock");
  await page.getByLabel("Parent PIN", { exact: true }).fill(PIN);
  await context.setOffline(true);
  await page.getByRole("button", { name: "Enter parent mode", exact: true }).click();
  await expect(page.locator("form").getByRole("alert")).toHaveText(CONNECTION);
  await comeBack(page, context);
  await page.getByLabel("Parent PIN", { exact: true }).fill(PIN);
  await page.getByRole("button", { name: "Enter parent mode", exact: true }).click();
  await tab(page, "Tests").click();
  await expect(page.getByRole("button", { name: "Send Fractions", exact: true })).toBeVisible();
  await context.setOffline(true);
  await page.getByRole("button", { name: "Send Fractions", exact: true }).click();
  await expect(page.locator(".px-unit-list li", { hasText: "Fractions" }).first().getByRole("alert")).toHaveText(CONNECTION);
  await noRawWords(page);
  await comeBack(page, context);
});

test("a parent's upload during a restart says it in plain words, and a lost reply is not a lost page", async ({ page, context }) => {
  const family = await createFamily(context);
  await openParent(page, context);
  await tab(page, "Work").click();
  const uploads = `**/api/learning/parent/${family.kid.id}/uploads*`;
  await page.route(uploads, (route) =>
    route.request().method() === "POST" ? route.fulfill({ status: 502, contentType: "text/html", body: "<html>bad gateway</html>" }) : route.continue());
  await page.getByLabel("Upload work", { exact: true }).setInputFiles(PHOTO);
  await expect(page.getByRole("alert").filter({ hasText: "Something went wrong on our end." })).toBeVisible();
  await noRawWords(page);
  await page.unroute(uploads);
  await page.route(uploads, async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    await route.fetch();
    await route.abort("connectionreset");
  });
  await page.getByLabel("Upload work", { exact: true }).setInputFiles(await bytes("math-worksheet.png"));
  await expect(page.locator(".homework-entry")).toHaveCount(1);
  await expect(page.locator(".account-error")).toHaveCount(0);
});

test("Add child tapped twice on a bad connection adds one child, and the half-filled form is kept", async ({ page, context }) => {
  await createFamily(context);
  await openParent(page, context);
  await tab(page, "Family and settings").click();
  await page.getByRole("button", { name: "Add child", exact: true }).click();
  await page.getByLabel("First name or nickname").fill("Mia");
  await page.getByLabel("Grade", { exact: true }).selectOption("2");
  await goOffline(page, context);
  await comeBack(page, context);
  await expect(page.getByLabel("First name or nickname")).toHaveValue("Mia");
  let replies = 0;
  await page.route("**/api/parent/profiles", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    const response = await route.fetch();
    replies += 1;
    // Mia is saved, and the parent's phone never hears about it.
    return replies === 1 ? route.abort("connectionreset") : route.fulfill({ response });
  });
  const add = page.locator(".child-editor").getByRole("button", { name: "Add child", exact: true });
  await add.click();
  await expect(page.locator(".child-editor").getByRole("alert")).toHaveText(CONNECTION);
  await add.click();
  await expect(page.locator(".child-editor")).toHaveCount(0);
  await expect(page.locator(".managed-profile").getByRole("heading", { name: "Mia", exact: true })).toHaveCount(1);
  const { profiles } = await (await context.request.get("/api/parent/profiles")).json();
  expect(profiles.map((kid: { firstName: string }) => kid.firstName)).toEqual(["Alex", "Mia"]);
});

test("taking back a started test shows how far it is and asks first", async ({ page, context }) => {
  const family = await createFamily(context);
  await openParent(page, context);
  await tab(page, "Tests").click();
  await page.getByRole("button", { name: "Send Fractions", exact: true }).click();
  const row = page.locator(".px-unit-list li", { hasText: "Take back" });
  await expect(row).toContainText("Sent. Not started yet.");
  let answered = 9;
  await page.route(`**/api/practice/parent/${family.kid.id}/tests*`, async (route) => {
    if (route.request().method() !== "GET") return route.continue();
    const response = await route.fetch();
    const data = await response.json();
    for (const unit of data.units) if (unit.sentTestId) unit.answered = answered;
    return route.fulfill({ response, json: data });
  });
  // The child answered while this page was open. The tap asks with the newest count.
  await page.getByRole("button", { name: "Take back Fractions", exact: true }).click();
  const question = page.getByRole("alertdialog", { name: "Take back Fractions" });
  await expect(question).toContainText("Alex has already done 9 of 10.");
  await expect(question).toBeInViewport();
  await question.getByRole("button", { name: "Let Alex finish", exact: true }).click();
  await expect(row).toContainText("Alex has done 9 of 10.");
  await page.getByRole("button", { name: "Take back Fractions", exact: true }).click();
  await question.getByRole("button", { name: "Yes, take it back", exact: true }).click();
  await expect(page.getByRole("button", { name: "Send Fractions", exact: true })).toBeVisible();
  // One that nobody started goes back with one tap, as before.
  answered = 0;
  await page.getByRole("button", { name: "Send Graphs", exact: true }).click();
  await page.getByRole("button", { name: "Take back Graphs", exact: true }).click();
  await expect(page.getByRole("button", { name: "Send Graphs", exact: true })).toBeVisible();
});

test("every upload in the list keeps itself up to date, and each problem says what to do", async ({ page, context }) => {
  const family = await createFamily(context);
  const at = Date.now() / 1000;
  const item = (id: string, more: object) => ({ id, pageCount: 1, createdAt: at, updatedAt: at, title: null, error: null, working: false, ...more });
  let read = false;
  await page.route(`**/api/learning/parent/${family.kid.id}/uploads*`, (route) =>
    route.fulfill({
      json: {
        uploads: [
          ...["a", "b", "c"].map((id) => item(id, read ? { state: "completed", stage: "completed", title: "Math" } : { state: "processing", stage: "extraction", working: true })),
          item("d", { state: "failed", stage: "extraction", error: { code: "unreadable_page", canRetry: false, message: "We couldn’t read this page. Take a new photo in bright light, with the whole page flat and in view." } }),
          item("e", { state: "failed", stage: "extraction", working: true, error: { code: "provider_unavailable", canRetry: false, message: "Something went wrong on our end. We’re trying again by ourselves, so you don’t need to do anything." } }),
        ],
      },
    }));
  await openParent(page, context);
  await tab(page, "Work").click();
  const rows = page.locator(".homework-entry");
  await expect(rows).toHaveCount(5);
  for (const index of [0, 1, 2]) await expect(rows.nth(index)).toContainText("reading now");
  // A blurry photo needs a new photo, and our own trouble needs nothing from the parent. Neither offers another try.
  await expect(rows.nth(3)).toContainText("Take a new photo in bright light");
  await expect(rows.nth(4)).toContainText("you don’t need to do anything");
  await expect(page.getByRole("button", { name: "Try again", exact: true })).toHaveCount(0);
  await expect(page.locator(".portal-main")).not.toContainText(/extraction|failed|processing|provider/i);
  read = true;
  // Nothing is open, and nobody reloads.
  for (const index of [0, 1, 2]) await expect(rows.nth(index)).toContainText("1 page · read");
});

test("on a small phone the title and the first item of every parent page show without scrolling", async ({ page, context }) => {
  test.setTimeout(90_000);
  await createFamily(context);
  await page.setViewportSize({ width: 375, height: 667 });
  // Only the Sidekick team reviews games, and only they get that link.
  await page.route("**/api/games/review/me", (route) => route.fulfill({ json: { reviewer: false } }));
  await mutate(context.request, "/api/parent/pin/verify", { pin: PIN });
  for (const [firstName, avatarKey] of [["Mia", "owl"], ["Christopher", "bear"], ["Zoe", "cat"]])
    await mutate(context.request, "/api/parent/profiles", { firstName, grade: "2", avatarKey });
  await openParent(page, context);
  await tab(page, "Work").click();
  await page.getByLabel("Upload work", { exact: true }).setInputFiles(PHOTO);
  await expect(page.locator(".homework-details .problem-card").first()).toBeVisible();
  await page.getByRole("button", { name: "Hide work", exact: true }).first().click();
  const first: Record<string, Locator> = {
    "Skill map": page.locator(".skill-area").first(),
    Work: page.locator(".homework-entry article").first(),
    Games: page.locator(".game-history-note, .game-history-list li").first(),
    Lessons: page.locator(".game-history-note, .game-history-list li").first(),
    Tests: page.locator(".px-unit-list li").first(),
    "Family and settings": page.locator(".managed-profile").first(),
  };
  for (const [name, item] of Object.entries(first)) {
    await tab(page, name).click();
    await expect(item).toBeVisible();
    // The page is drawn again once its data is there, and for a moment the title is gone. Measure when both are back.
    await expect(async () => {
      expect(await page.evaluate(() => window.scrollY), name).toBe(0);
      const title = await page.locator(".portal-main :is(h1, h2)").first().boundingBox({ timeout: 1_000 });
      expect(title, `${name}: title`).not.toBeNull();
      expect(title!.y + title!.height, `${name}: title`).toBeLessThan(667);
      const box = await item.boundingBox({ timeout: 1_000 });
      expect(box, `${name}: first item`).not.toBeNull();
      expect(box!.y + Math.min(box!.height, 60), `${name}: first item`).toBeLessThanOrEqual(667);
    }).toPass({ timeout: 10_000 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), name).toBeLessThanOrEqual(0);
    // The menu is one row, and every page is one tap away.
    const tops = await page.locator(".portal-nav button:not(.portal-nav-family)").evaluateAll((all) => all.map((one) => Math.round(one.getBoundingClientRect().top)));
    expect(new Set(tops).size, name).toBe(1);
  }
  // Another child is one tap away too, and the page stays the same one.
  await tab(page, "Work").click();
  await page.getByRole("group", { name: "Children" }).getByRole("button", { name: /Zoe/ }).click();
  await expect(page.getByRole("heading", { name: "Zoe’s work.", level: 1 })).toBeVisible();
});

test("on a phone, whatever a tap opens in Family and settings is on the screen", async ({ page, context }) => {
  await createFamily(context);
  await mutate(context.request, "/api/parent/pin/verify", { pin: PIN });
  for (const firstName of ["Mia", "Ben", "Zoe", "Christopher"])
    await mutate(context.request, "/api/parent/profiles", { firstName, grade: "2", avatarKey: "owl" });
  await openParent(page, context);
  await tab(page, "Family and settings").click();
  const row = (name: string) => page.locator(".managed-profile", { has: page.getByRole("heading", { name, exact: true }) });
  await page.getByRole("button", { name: "Edit Christopher", exact: true }).click();
  await expect(row("Christopher").getByRole("heading", { name: "Edit Christopher’s profile" })).toBeInViewport();
  await expect(row("Christopher").getByLabel("First name or nickname")).toBeInViewport();
  await page.getByRole("button", { name: "Delete Alex", exact: true }).click();
  await expect(page.locator(".child-editor")).toHaveCount(0);
  await expect(row("Alex").getByRole("alertdialog")).toContainText("This deletes everything Sidekick has for Alex");
  await expect(row("Alex").getByRole("button", { name: "Yes, delete it all", exact: true })).toBeInViewport();
  await row("Alex").getByRole("button", { name: "Keep Alex", exact: true }).click();

  // Each form has its own message, right above its own button.
  const near = async (form: Locator, button: string, words: string) => {
    const message = form.getByRole("alert");
    await expect(message).toHaveText(words);
    await expect(message).toBeInViewport();
    const [text, tap] = [(await message.boundingBox())!, (await form.getByRole("button", { name: button, exact: true }).boundingBox())!];
    expect(tap.y - (text.y + text.height)).toBeLessThan(60);
  };
  const pinForm = page.locator("form.settings-form", { hasText: "Change your PIN" });
  const passwordForm = page.locator("form.settings-form", { hasText: "Change your password" });
  await passwordForm.getByLabel("Current password", { exact: true }).fill("not the password");
  await passwordForm.getByLabel("New password", { exact: true }).fill("another password");
  await passwordForm.getByRole("button", { name: "Change password", exact: true }).click();
  await near(passwordForm, "Change password", "The account password is incorrect.");
  await expect(pinForm.getByRole("alert")).toHaveCount(0);
  await pinForm.getByLabel("Current PIN").fill("9999");
  await pinForm.getByLabel("New PIN", { exact: true }).fill("4321");
  await pinForm.getByLabel("Confirm new PIN").fill("4321");
  await pinForm.getByRole("button", { name: "Change PIN", exact: true }).click();
  await near(pinForm, "Change PIN", "That PIN is incorrect.");
  await pinForm.getByLabel("Current PIN").fill(PIN);
  await pinForm.getByRole("button", { name: "Change PIN", exact: true }).click();
  // It says it worked, and the new PIN leads back to the same page.
  await expect(page.getByText("Your new PIN is saved. Enter it to open parent mode.", { exact: true })).toBeVisible();
  await page.getByLabel("Parent PIN", { exact: true }).fill("4321");
  await page.getByRole("button", { name: "Enter parent mode", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Parent settings", exact: true })).toBeVisible();
});

test("Back moves inside parent mode and locks it only on the way out", async ({ page, context }) => {
  const family = await createFamily(context);
  await page.route(/\/api\/practice\/parent\/[^/]+\/tests(\?.*)?$/, async (route) => {
    const response = await route.fetch();
    const data = await response.json();
    return route.fulfill({ response, json: { ...data, finished: [{ id: "t1", title: "Fractions", score: 7, total: 10, finishedAt: Date.now() / 1000, sentByParent: true }] } });
  });
  await page.route("**/tests/t1", (route) =>
    route.fulfill({ json: { id: "t1", name: "Alex", title: "Fractions", kind: "unit", score: 7, total: 10, finishedAt: Date.now() / 1000, sentByParent: true, topics: [], doing: null, answers: [] } }));
  await mutate(context.request, "/api/session/picker");
  await page.goto("/profiles");
  await page.getByRole("button", { name: /Parent.*PIN protected/ }).click();
  await page.getByLabel("Parent PIN", { exact: true }).fill(PIN);
  await page.getByRole("button", { name: "Enter parent mode", exact: true }).click();
  await tab(page, "Tests").click();
  await page.getByRole("button", { name: /7 of 10/ }).click();
  await expect(page.getByRole("heading", { name: "Alex got 7 of 10 on Fractions" })).toBeVisible();
  // Ids only: a child's name never goes in the address.
  expect(page.url()).toContain(`view=tests&child=${family.kid.id}&test=t1`);
  expect(page.url()).not.toMatch(/alex/i);
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Practice tests", exact: true })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("heading", { name: "One piece for every skill", level: 1 })).toBeVisible();
  expect((await context.request.get("/api/parent/profiles")).status()).toBe(200);
  await page.goForward();
  await expect(page.getByRole("heading", { name: "Practice tests", exact: true })).toBeVisible();
  await page.goBack();
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Who’s learning today?" })).toBeVisible();
  await expect.poll(async () => (await context.request.get("/api/parent/profiles")).status()).toBe(403);
  // Forward does not open it again.
  await page.goForward();
  await expect(page.getByText("Parent mode", { exact: true })).toHaveCount(0);
});

test("after a while away the PIN page says why and goes back to the same child and page; scrolling counts as being there", async ({ page, context }) => {
  await createFamily(context);
  await mutate(context.request, "/api/parent/pin/verify", { pin: PIN });
  const mia = await (await mutate(context.request, "/api/parent/profiles", { firstName: "Mia", grade: "2", avatarKey: "owl" })).json();
  await mutate(context.request, "/api/session/picker");
  let soon = false;
  // The half hour is over a few seconds after the PIN.
  await page.route(/\/api\/parent\/(pin\/verify|activity)$/, async (route) => {
    const response = await route.fetch();
    const session = await response.json();
    return route.fulfill({ response, json: soon ? { ...session, parentExpiresAt: Date.now() / 1000 + 6 } : session });
  });
  await page.goto("/parent/unlock");
  soon = true;
  await page.getByLabel("Parent PIN", { exact: true }).fill(PIN);
  await page.getByRole("button", { name: "Enter parent mode", exact: true }).click();
  await page.getByRole("group", { name: "Children" }).getByRole("button", { name: /Mia/ }).click();
  await tab(page, "Work").click();
  await expect(page.getByRole("heading", { name: "Mia’s work.", level: 1 })).toBeVisible();
  // The server's side of the same thing.
  await context.request.fetch("/api/session/picker", { method: "POST", headers: { Origin: "http://localhost:3000", "X-CSRF-Token": (await (await context.request.get("/api/auth/csrf")).json()).csrfToken } });
  await expect(page.getByText("You were away for a while, so we locked this. Enter your PIN to pick up where you left off.", { exact: true })).toBeVisible();
  soon = false;
  await page.getByLabel("Parent PIN", { exact: true }).fill(PIN);
  await page.getByRole("button", { name: "Enter parent mode", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Mia’s work.", level: 1 })).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`view=work&child=${mia.id}$`));
  // Reading with the mouse wheel keeps parent mode open.
  await page.clock.install();
  await page.clock.fastForward(31_000);
  const kept = page.waitForRequest((request) => request.url().endsWith("/api/parent/activity"));
  await page.mouse.move(200, 500);
  await page.mouse.wheel(0, 300);
  await kept;
});

test("a parent finds a skill in everyday words, and a search is never a dead end", async ({ page, context }) => {
  await createFamily(context);
  await openParent(page, context);
  const box = page.getByRole("searchbox", { name: "Find a skill" });
  const panel = page.locator(".skill-map-panel");
  for (const [words, skill] of [
    ["times tables", "Know multiplication facts for 0, 1, 2, 5, 10"],
    ["borrowing", "Subtract 3-digit numbers with regrouping, including across zeros"],
    ["telling time", "Tell and write time to the nearest minute"],
    ["bigger fraction", "Compare fractions with the same numerator or denominator"],
    ["facts multiplication", "Know multiplication facts for 0, 1, 2, 5, 10"],
    ["fracton", "Identify the whole for a fraction"],
    ["main idea", "Determine the main idea"],
    ["L.3.1b", "Form and use regular and irregular plural nouns"],
    ["w.3.1a", "Introduce the topic, state an opinion, organize reasons"],
  ]) {
    await box.fill(words);
    await expect(panel.getByRole("heading", { name: skill, exact: true }), words).toBeVisible();
    // On a phone it shows right under the box, not under the whole map.
    await expect(panel.getByRole("heading").first()).toBeInViewport();
  }
  await box.fill("dinosaurs");
  await expect(panel.getByRole("heading", { name: "Nothing called “dinosaurs” here." })).toBeVisible();
  await panel.getByRole("button", { name: "Fractions", exact: true }).click();
  await expect(panel.getByRole("heading", { name: "Fractions", exact: true })).toBeVisible();
  await expect(box).toHaveValue("");
});

test("every code printed on the map finds its own skills, in every grade and subject", async () => {
  const rows: { subject: string; subskill: string; skill_id: string; ccss_substandard: string | null }[] =
    JSON.parse(await readFile(path.join(process.cwd(), "data/sidekick_skill_map_v2.json"), "utf8"));
  const skills = rows.map((row) => ({ name: row.subskill, subject: row.subject === "Math" ? "math" : "ela", commonCoreCode: row.ccss_substandard || row.skill_id }) as LearningSkill);
  const codes = [...new Set(skills.map((skill) => skill.commonCoreCode))];
  expect(codes).toEqual(expect.arrayContaining(["3.NF.A.1", "K.CC.B.4a", "L.3.1b", "W.7.1a", "RL.11-12.1", "A-REI.B.3", "GA-1-PAR.3.1"]));
  for (const code of codes) {
    const found = searchSkills(skills, code);
    expect(found.exact && found.matches.some((skill) => skill.commonCoreCode === code), code).toBe(true);
    expect(found.matches.filter((skill) => !skill.commonCoreCode.startsWith(code)), code).toEqual([]);
  }
  // The start of a code finds everything under it, small letters or not.
  expect(searchSkills(skills, "f-le").matches.every((skill) => skill.commonCoreCode.startsWith("F-LE"))).toBe(true);
  // Everyday words with a dash are still words.
  expect(searchSkills(skills, "multi-digit").matches.length).toBeGreaterThan(0);
});

test("what a parent types finds the skill they mean in the first three, in their child's grade", async () => {
  type Row = { subject: string; grade: string; subskill: string; skill_id: string; ccss_substandard: string | null; parent_explain?: string };
  const rows: Row[] = JSON.parse(await readFile(path.join(process.cwd(), "data/sidekick_skill_map_v2.json"), "utf8"));
  // The courses and reading bands of a high school grade, as the map lists them (grade_labels in backend/gap/catalog.py).
  const usual: Record<string, string[]> = { "9": ["Algebra 1", "9-10"], "10": ["Geometry", "9-10"], "11": ["Algebra 2", "11-12"], "12": ["Precalculus", "11-12"] };
  // A fix for one word must not break another, so every kind of search that once went wrong is here with the ones that never did.
  const typed: [string, string, string][] = [
    ["2", "2 digit subtraction", "subtract"],
    ["2", "two digit subtraction", "subtract"],
    ["3", "2 digit addition", "add"],
    ["4", "2 digit multiplication", "multipl"],
    ["2", "3 digit numbers", "three-digit|hundreds|1,?000"],
    ["6", "ratios", "ratio"],
    ["7", "ratios", "ratio|unit rate|proportion"],
    ["7", "unit rate", "unit rate"],
    ["7", "speed", "rate|proportion"],
    ["6", "speed", "rate|speed"],
    ["10", "proofs", "prove|proof"],
    ["10", "proof", "prove|proof"],
    ["10", "citations", "cit|evidence"],
    ["9", "citing sources", "cit|source"],
    ["K", "writing numbers", "write"],
    ["1", "writing numbers", "write|numeral"],
    ["2", "reading", "read|text|story|word"],
    ["3", "reading", "read|text|story|word"],
    ["2", "writing", "writ|sentence|opinion"],
    ["3", "writing", "writ|opinion|paragraph"],
    ["3", "times tables", "multipl"],
    ["3", "borrowing", "subtract"],
    ["4", "long division", "divi|quotient|remainder"],
    ["3", "fractions", "fraction"],
    ["3", "bigger fraction", "compar"],
    ["1", "telling time", "time|clock"],
    ["2", "money", "money|coin|dollar|cent"],
    ["5", "decimals", "decimal"],
    ["3", "rounding", "round"],
    ["3", "area", "area"],
    ["3", "perimeter", "perimeter"],
    ["8", "slope", "slope"],
    ["K", "letters", "letter"],
    ["1", "phonics", "sound|decod|blend"],
    ["2", "vowels", "vowel"],
    ["4", "main idea", "main idea"],
    ["5", "figurative language", "figurative|simile|metaphor|idiom"],
    ["3", "fracton", "fraction"],
    ["3", "multiplacation", "multipl"],
    ["4", "divison", "divi"],
    ["6", "percents", "percent"],
    ["7", "negative numbers", "negative|integer|rational"],
    ["8", "pythagorean theorem", "pythag|right triangle|hypoten"],
    ["K", "counting to 100", "count"],
    ["K", "counting", "count"],
    ["2", "word problems", "problem"],
    ["5", "volume", "volume"],
    ["4", "angles", "angle"],
    ["9", "quadratics", "quadratic"],
    ["11", "logarithms", "logarithm|exponential"],
    ["10", "triangles", "triangle"],
    ["9", "functions", "function"],
    ["7", "probability", "probab|chance"],
    ["6", "mean", "mean|center|average"],
    ["5", "spelling", "spell"],
    ["4", "punctuation", "comma|quotation|punctuat"],
    ["2", "graphs", "graph|plot|data"],
    ["6", "greatest common factor", "factor"],
    ["1", "ten more", "10 more|ten more|10 less"],
    ["3", "equal shares", "equal|part|share"],
    ["1", "halves", "hal(f|ves)|equal"],
    ["9", "rational expressions", "rational"],
    ["K", "shapes", "shape|circle|triangle"],
    ["2", "odd and even", "odd|even"],
    ["5", "order of operations", "parenthes|grouping|express|operation"],
    ["4", "factors", "factor|multiple"],
    ["7", "circles", "circle|circumference"],
    ["6", "dividing fractions", "divi"],
    ["5", "multiplying fractions", "multipl"],
    ["4", "adding fractions", "add"],
    ["3", "comprehension", "ask|answer|main|detail|text"],
    ["1", "sentences", "sentence"],
    ["6", "essays", "argument|opinion|claim|essay"],
  ];
  const missed = typed.filter(([grade, words, wanted]) => {
    const skills = rows.filter((row) => (usual[grade] ?? [grade]).includes(String(row.grade)))
      .map((row) => ({ name: row.subskill, subject: row.subject === "Math" ? "math" : "ela", commonCoreCode: row.ccss_substandard || row.skill_id, parentExplanation: row.parent_explain }) as LearningSkill);
    return !searchSkills(skills, words).matches.slice(0, 3).some((skill) => new RegExp(wanted, "i").test(skill.name));
  });
  expect(missed.map(([grade, words]) => `${grade}: ${words}`)).toEqual([]);
});

test("the biggest need is first in an area", async ({ page, context }) => {
  const family = await createFamily(context);
  await page.route(`**/api/parent/dashboard/${family.kid.id}`, async (route) => {
    const response = await route.fetch();
    const data = await response.json();
    const fractions = data.skills.filter((skill: { area: string }) => skill.area === "Fractions");
    const answers = (right: number, wrong: number) => [...Array(right).fill("correct"), ...Array(wrong).fill("incorrect")].map((correctness, i) => ({ id: String(i), question: `Question ${i + 1}`, correctness, eligible: true }));
    [[3, 1], [1, 1], [0, 3]].forEach(([right, wrong], i) => Object.assign(fractions[i], { status: "needs_support", name: `${right} right, ${wrong} wrong`, evidence: answers(right, wrong) }));
    return route.fulfill({ response, json: data });
  });
  await openParent(page, context);
  await page.getByRole("button", { name: /^Fractions/ }).click();
  await expect(page.locator(".skill-map-panel .skill-card h4")).toHaveText(["0 right, 3 wrong", "1 right, 1 wrong", "3 right, 1 wrong"]);
});

test("a skill card says which earlier skill comes first, and an earlier skill says why it is there", async ({ page, context }) => {
  const family = await createFamily(context);
  await page.route(`**/api/parent/dashboard/${family.kid.id}`, async (route) => {
    const response = await route.fetch();
    const data = await response.json();
    const [later, earlier] = data.skills.filter((skill: { area: string }) => skill.area === "Fractions");
    Object.assign(later, { status: "needs_support", name: "Add fractions", workingOnFirst: { id: earlier.id, name: "Equal fractions" } });
    Object.assign(earlier, { status: "needs_support", basis: "play", name: "Equal fractions", checkedFor: { id: later.id, name: "Add fractions" } });
    return route.fulfill({ response, json: data });
  });
  await openParent(page, context);
  await page.getByRole("button", { name: /^Fractions/ }).click();
  const card = (name: string) => page.locator(".skill-map-panel .skill-card").filter({ has: page.getByRole("heading", { name, exact: true }) });
  await expect(card("Add fractions")).toContainText("Working on “Equal fractions” first, since “Add fractions” builds on it.");
  await expect(card("Equal fractions")).toContainText("The last round of a game on this was hard for Alex. “Add fractions” builds on it, so this comes first.");
  await expect(card("Equal fractions")).not.toContainText("Working on");
  await card("Add fractions").scrollIntoViewIfNeeded();
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-skill-comes-first.png", fullPage: true });
});

test("a Google family that is locked out is offered Google, not a password it never had", async ({ page, context }) => {
  await createFamily(context);
  await mutate(context.request, "/api/session/picker");
  await page.route("**/api/parent/gate", (route) =>
    route.fulfill({ json: { pinSetupRequired: false, lockedUntil: Date.now() / 1000 + 90, lockedSeconds: 90, hasPassword: false, googleConnected: true, googleReauthRequired: true } }));
  await page.goto("/parent/unlock");
  await expect(page.getByText(/You can try again in about 2 minutes, at/)).toBeVisible();
  await page.getByRole("button", { name: "Use Google", exact: true }).click();
  await expect(page.getByRole("button", { name: "Verify with Google", exact: true })).toBeVisible();
  await expect(page.locator("input[type=password]")).toHaveCount(0);
});

test("the kid home has nothing that is not there yet, and lost addresses get a friendly page", async ({ page, context }) => {
  const family = await createFamily(context);
  for (const [width, height] of [[375, 667], [390, 844], [1280, 860]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/kid");
    await expect(page.getByRole("link", { name: /^Practice/ })).toBeVisible();
    await expect(page.locator("main")).not.toContainText(/coming soon|on its way|chat/i);
    await expect(page.locator("main input")).toHaveCount(0);
    // The two things to do are two pieces that touch, side by side or one on top of the other, in the middle of the page.
    await expect(async () => {
      const [upload, practice] = await page.locator(".kid-actions > *").evaluateAll((all) => all.map((one) => one.getBoundingClientRect().toJSON()));
      if (width > 760) expect(Math.abs(upload.right - practice.left)).toBeLessThan(2);
      else expect(Math.abs(upload.bottom - practice.top)).toBeLessThan(2);
      expect(Math.abs((upload.left + practice.right) / 2 - width / 2)).toBeLessThan(2);
    }).toPass({ timeout: 5_000 }); // Practice clicks into place first
  }
  await expect(page).toHaveTitle("My page · Sidekick");
  await page.goto("/there-is-no-such-page");
  await expect(page.getByRole("heading", { name: "We can’t find that page.", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Go to Sidekick", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Hey, Alex!" })).toBeVisible();
  // A saved original opened after parent mode locked, in a tab of its own: a sentence, not the server's reply.
  await page.goto(`/api/learning/parent/${family.kid.id}/uploads/none/file`);
  await expect(page.getByRole("heading", { name: "This didn’t open.", exact: true })).toBeVisible();
  await noRawWords(page);
  // The app itself still gets the reply it can read.
  expect((await (await context.request.get(`/api/learning/parent/${family.kid.id}/uploads/none/file`)).json()).error.code).toBe("parent_required");
});
