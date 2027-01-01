import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";
import { test, expect, type Frame, type Page } from "@playwright/test";
import { createFamily, mutate, PIN } from "./helpers";

const execute = promisify(execFile);

// Finish reading the uploaded test page and store a checked lesson for it (the model's part is synthetic).
async function readAndStoreLesson(kidId: string, uploadId: string) {
  const database = process.env.SIDEKICK_E2E_DATABASE_URL;
  expect(database, "Playwright must provide its isolated database URL").toBeTruthy();
  const { stdout } = await execute("backend/.venv/bin/python", [
    "tests/e2e/lesson_fixture.py",
    database!,
    kidId,
    uploadId,
  ]);
  return JSON.parse(stdout) as { id: string; title: string; parts: number };
}

async function uploadWork(page: Page, pageName: string) {
  await page.goto("/kid/homework");
  await page
    .getByLabel("Choose work image", { exact: true })
    .setInputFiles(path.join(process.cwd(), "fixtures/pages", pageName));
  const extracted = page.waitForResponse(
    (response) => response.url().endsWith("/api/extract") && response.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Read my work", exact: true }).click();
  const response = await extracted;
  expect(response.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Nice work, Alex.", exact: true })).toBeVisible();
  const uploadId = response.headers()["x-sidekick-upload-id"];
  expect(uploadId).toBeTruthy();
  await expect(page).toHaveURL(new RegExp(`/kid/homework\\?upload=${uploadId}$`));
  return uploadId;
}

// The last part: the child's own problem, and then the new one they do alone ("Area of a 6 by 4 rectangle").
async function finishLesson(lesson: Frame) {
  await lesson.locator('#card button.ntile[data-v="15"]').click({ timeout: 60_000 });
  await tryAlone(lesson);
}
async function tryAlone(lesson: Frame) {
  await expect(lesson.locator("#card")).toContainText("Area of a 6 by 4 rectangle", { timeout: 60_000 });
  for (const digit of ["2", "4"]) await lesson.getByRole("button", { name: `Number ${digit}`, exact: true }).click();
  await lesson.getByRole("button", { name: "Check", exact: true }).click();
}

test("a lesson from the page shows up by itself, plays in a locked frame, and leads on to what is next", async ({ page, context }) => {
  test.setTimeout(240_000);
  const family = await createFamily(context);
  const uploadId = await uploadWork(page, "game-math-work.png");
  const card = page.getByRole("region", { name: "A short lesson from your page", exact: true });
  // Nothing is promised while the page is still being read.
  await expect(card).toHaveCount(0);
  const stored = await readAndStoreLesson(family.kid.id, uploadId);
  // The child's page stays open. Nobody reloads anything.
  await expect(card).toBeVisible({ timeout: 30_000 });
  await expect(card.getByRole("heading", { name: stored.title, exact: true })).toBeVisible();
  await expect(card.getByText(/^About \d+ minutes?\. Turn your sound on\.$/)).toBeVisible();
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-lesson-card.png", fullPage: true });

  await card.getByRole("link", { name: "Watch", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/kid/lessons/${stored.id}$`));
  const element = page.locator("iframe.game-frame");
  await expect(element).toBeVisible();
  // The frame is locked: scripts only, no same-origin access, no forms, no popups.
  expect(await element.getAttribute("sandbox")).toBe("allow-scripts");
  let frame: Frame | undefined;
  await expect
    .poll(() => {
      frame = page.frames().find((item) => item.url().includes(`/api/lessons/kid/${stored.id}/frame`));
      return Boolean(frame);
    })
    .toBe(true);
  const lesson = frame!;
  await expect(lesson.locator("#ptitle")).toHaveText(stored.title);
  // Inside the frame there is no cookie, no storage and no network.
  const inside = await lesson.evaluate(async () => {
    const attempt = (read: () => unknown) => {
      try {
        return String(read());
      } catch (error) {
        return "blocked: " + (error as Error).name;
      }
    };
    let network = "allowed";
    try {
      await fetch("/api/auth/session");
    } catch (error) {
      network = "blocked: " + (error as Error).name;
    }
    return {
      origin: self.origin,
      cookie: attempt(() => document.cookie),
      storage: attempt(() => localStorage.length),
      network,
    };
  });
  expect(inside.origin).toBe("null");
  expect(inside.cookie).toContain("blocked");
  expect(inside.storage).toContain("blocked");
  expect(inside.network).toContain("blocked");
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-lesson-start.png", fullPage: true });

  // Start it, the way a child would, and see it begin to talk.
  await lesson.locator("#go").click();
  await expect(lesson.locator("#cap")).not.toBeEmpty({ timeout: 20_000 });
  // Jump to the last part, where the child finishes their own problem.
  await lesson.locator("#segs .seg").last().click();
  const finished = page.waitForResponse(
    (response) => response.url().endsWith(`/api/lessons/kid/${stored.id}/finish`) && response.request().method() === "POST",
  );
  await finishLesson(lesson);
  expect((await finished).status()).toBe(200);
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-lesson-end.png", fullPage: true });
  // A game for the same page is approved while the lesson is open.
  await execute("backend/.venv/bin/python", [
    "tests/e2e/game_play_fixture.py",
    process.env.SIDEKICK_E2E_DATABASE_URL!,
    family.kid.id,
    uploadId,
    "approved",
  ]);
  await lesson.getByRole("button", { name: "Keep going", exact: true }).click({ timeout: 30_000 });

  // Back in the app: what next. Watching again brings the lesson back from its start.
  await expect(page.getByRole("heading", { name: "Nice work! What next?", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to my page", exact: true })).toHaveAttribute("href", `/kid/homework?upload=${uploadId}`);
  await page.getByRole("button", { name: "Watch again", exact: true }).click();
  await expect(page.locator("iframe.game-frame")).toBeVisible();
  let again: Frame | undefined;
  await expect
    .poll(() => {
      again = page.frames().find((item) => item.url().includes(`/api/lessons/kid/${stored.id}/frame`));
      return Boolean(again);
    })
    .toBe(true);
  await expect(again!.locator("#go")).toBeVisible();

  // From the end again, the game for this page is one tap away.
  await again!.locator("#go").click();
  await again!.locator("#segs .seg").last().click();
  await finishLesson(again!);
  await again!.getByRole("button", { name: "Keep going", exact: true }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Play the game", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/kid/games/[0-9a-f]+\\?upload=${uploadId}$`));
  await expect(page.locator("iframe.game-frame")).toBeVisible();
});

test("the child comes back to their page from its lesson and its game", async ({ page, context }) => {
  test.setTimeout(150_000);
  const family = await createFamily(context);
  const uploadId = await uploadWork(page, "game-math-work.png");
  const stored = await readAndStoreLesson(family.kid.id, uploadId);
  await execute("backend/.venv/bin/python", [
    "tests/e2e/game_play_fixture.py",
    process.env.SIDEKICK_E2E_DATABASE_URL!,
    family.kid.id,
    uploadId,
    "approved",
  ]);
  const myPage = new RegExp(`/kid/homework\\?upload=${uploadId}$`);
  const lessonCard = page.getByRole("region", { name: "A short lesson from your page", exact: true });
  const gameCard = page.getByRole("region", { name: "A game for this skill", exact: true });
  await expect(lessonCard).toBeVisible({ timeout: 30_000 });

  // Into the lesson and back: the page is there again, with what was read and both cards.
  await lessonCard.getByRole("link", { name: "Watch", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/kid/lessons/${stored.id}$`));
  await expect(page.locator("iframe.game-frame")).toBeVisible();
  await page.getByRole("link", { name: "Back", exact: true }).click();
  await expect(page).toHaveURL(myPage);
  await expect(page.getByRole("heading", { name: "Nice work, Alex.", exact: true })).toBeVisible();
  await expect(lessonCard).toBeVisible();
  await expect(gameCard).toBeVisible({ timeout: 20_000 });

  // The browser's own back button works too, and so does opening the page again from its address.
  await lessonCard.getByRole("link", { name: "Watch", exact: true }).click();
  await expect(page.locator("iframe.game-frame")).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(myPage);
  await expect(page.getByRole("heading", { name: "Nice work, Alex.", exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Nice work, Alex.", exact: true })).toBeVisible();
  await expect(lessonCard).toBeVisible();

  // Into the game and back.
  await gameCard.getByRole("button", { name: /^(Play|Keep playing)$/ }).click();
  await expect(page).toHaveURL(new RegExp(`/kid/games/[0-9a-f]+\\?upload=${uploadId}$`));
  await expect(page.locator("iframe.game-frame")).toBeVisible();
  await page.getByRole("link", { name: "Back", exact: true }).click();
  await expect(page).toHaveURL(myPage);
  await expect(page.getByRole("heading", { name: "Nice work, Alex.", exact: true })).toBeVisible();
  await expect(gameCard).toBeVisible({ timeout: 20_000 });
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-back-to-my-page.png", fullPage: true });

  // Upload another clears the address, and an upload that is not this child's opens the plain upload screen.
  await page.goto("/kid/homework?upload=not-an-upload");
  await expect(page.getByRole("heading", { name: "Upload any of your work", exact: true })).toBeVisible();
  await expect(page).toHaveURL(/\/kid\/homework$/);
});

test("a child's lessons wait on their home screen, and Back from one goes home", async ({ page, context }) => {
  test.setTimeout(120_000);
  const family = await createFamily(context);
  const uploadId = await uploadWork(page, "game-math-work.png");
  const stored = await readAndStoreLesson(family.kid.id, uploadId);

  await page.goto("/kid");
  const practice = page.getByRole("region", { name: "Keep practicing", exact: true });
  await expect(practice).toBeVisible();
  const card = practice.getByRole("link", { name: new RegExp(stored.title) });
  await expect(card).toBeVisible();
  await expect(card).toContainText("Watch");
  await expect(card).toContainText(/About \d+ minutes?/);
  await expect(practice).not.toContainText(/needs support|on track|not enough|wrong/i);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-home-lessons.png", fullPage: true });

  await card.click();
  await expect(page).toHaveURL(new RegExp(`/kid/lessons/${stored.id}\\?from=home$`));
  await expect(page.locator("iframe.game-frame")).toBeVisible();
  await page.getByRole("link", { name: "Back", exact: true }).click();
  await expect(page).toHaveURL(/\/kid$/);
  await expect(practice.getByRole("link", { name: new RegExp(stored.title) })).toBeVisible();
});

test("a lesson cannot be opened by another child or without a child session", async ({ page, context }) => {
  test.setTimeout(90_000);
  const family = await createFamily(context);
  const uploadId = await uploadWork(page, "game-math-work.png");
  const stored = await readAndStoreLesson(family.kid.id, uploadId);
  const own = await context.request.get(`/api/lessons/kid/${stored.id}`);
  expect(own.status()).toBe(200);
  expect((await own.json()).title).toBe(stored.title);
  const other = await context.browser()!.newContext();
  try {
    await createFamily(other);
    expect((await other.request.get(`/api/lessons/kid/${stored.id}`)).status()).toBe(404);
    expect((await other.request.get(`/api/lessons/kid/${stored.id}/frame`)).status()).toBe(404);
    expect((await other.request.get(`/api/lessons/kid/suggestion?uploadId=${uploadId}`)).status()).toBe(404);
  } finally {
    await other.close();
  }
  const signedOut = await context.browser()!.newContext();
  try {
    expect((await signedOut.request.get(`http://localhost:3000/api/lessons/kid/${stored.id}/frame`)).status()).toBe(401);
  } finally {
    await signedOut.close();
  }
});


test("a parent sees each lesson made for their child, how it was watched, and can watch it too", async ({ page, context }) => {
  test.setTimeout(150_000);
  const family = await createFamily(context);
  const uploadId = await uploadWork(page, "game-math-work.png");
  const stored = await readAndStoreLesson(family.kid.id, uploadId);
  // The child watches it to the end: the lesson page sends this when they finish.
  const view = await (await context.request.get(`/api/lessons/kid/${stored.id}`)).json();
  const finished = await mutate(context.request, `/api/lessons/kid/${stored.id}/finish`, {
    token: view.messageToken,
    key: "e2e-watch-0001",
    result: { turns: [{ type: "number", tries: 0 }], ms: 70_000, whole: true },
  });
  expect(finished.ok(), await finished.text()).toBeTruthy();

  await mutate(context.request, "/api/session/picker");
  await page.goto("/profiles");
  await page.getByRole("button", { name: /Parent.*PIN protected/ }).click();
  await page.getByLabel("Parent PIN", { exact: true }).fill(PIN);
  await page.getByRole("button", { name: "Enter parent mode", exact: true }).click();
  await expect(page).toHaveURL(/\/parent\/dashboard$/);
  await page.getByRole("button", { name: "Lessons", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Alex’s lessons.", level: 1 })).toBeVisible();
  await expect(page.getByLabel("Lessons so far").locator("dd")).toHaveText(["1", "1"]);
  const list = page.locator(".lesson-history-list");
  await expect(list.getByText(stored.title, { exact: true })).toBeVisible();
  await expect(list.getByText("Watched to the end · every turn on the first try · about 1 min", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-parent-lessons.png", fullPage: true });

  // Watching it as a parent plays the same lesson, and is not kept as the child's watch.
  await list.getByRole("link", { name: `Watch ${stored.title}`, exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/parent/lessons/${family.kid.id}/${stored.id}$`));
  await expect(page.getByRole("heading", { name: stored.title, level: 1 })).toBeVisible();
  let frame: Frame | undefined;
  await expect
    .poll(() => {
      frame = page.frames().find((item) => item.url().includes(`/api/lessons/parent/${family.kid.id}/${stored.id}/frame`));
      return Boolean(frame);
    })
    .toBe(true);
  await expect(frame!.locator("#ptitle")).toHaveText(stored.title);
  await frame!.locator("#go").click();
  await expect(frame!.locator("#cap")).not.toBeEmpty({ timeout: 20_000 });
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-parent-watch.png", fullPage: true });

  // Back lands on the same child's lessons, and the count is unchanged.
  await page.getByRole("link", { name: "Back", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/parent/dashboard\\?view=lessons&child=${family.kid.id}$`));
  await expect(page.getByRole("heading", { name: "Alex’s lessons.", level: 1 })).toBeVisible();
  await expect(page.getByLabel("Lessons so far").locator("dd")).toHaveText(["1", "1"]);
  await expect(list.getByText("Watched to the end · every turn on the first try · about 1 min", { exact: true })).toBeVisible();
});

async function lessonFrame(page: Page, id: string, side = "kid") {
  let frame: Frame | undefined;
  await expect
    .poll(() => {
      frame = page.frames().find((item) => item.url().includes(`/api/lessons/${side}/`) && item.url().includes(`${id}/frame`));
      return Boolean(frame);
    })
    .toBe(true);
  await expect(frame!.locator("#ptitle")).not.toHaveText("Lesson");
  return frame!;
}

// Into the parent portal the way a parent gets there, and to one of its tabs.
async function enterParent(page: Page, context: import("@playwright/test").BrowserContext, tab: string) {
  await mutate(context.request, "/api/session/picker");
  await page.goto("/profiles");
  await page.getByRole("button", { name: /Parent.*PIN protected/ }).click();
  await page.getByLabel("Parent PIN", { exact: true }).fill(PIN);
  await page.getByRole("button", { name: "Enter parent mode", exact: true }).click();
  await expect(page).toHaveURL(/\/parent\/dashboard(\?|$)/);
  await page.getByRole("button", { name: tab, exact: true }).click();
}

test("sound turned off in a lesson stays off for the next lesson and for puzzles", async ({ page, context }) => {
  test.setTimeout(120_000);
  const family = await createFamily(context);
  const uploadId = await uploadWork(page, "game-math-work.png");
  const stored = await readAndStoreLesson(family.kid.id, uploadId);
  const setting = () => page.evaluate(() => localStorage.getItem("sidekick-puzzle-sound"));

  await page.goto(`/kid/lessons/${stored.id}`);
  let lesson = await lessonFrame(page, stored.id);
  const sound = lesson.locator("#snd");
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await lesson.locator("#cc").click();
  await expect(lesson.locator("#cc")).toHaveAttribute("aria-pressed", "false");
  await lesson.locator("#go").click();
  await sound.click();
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  // The words come up, so the lesson can still be followed.
  await expect(lesson.locator("#cc")).toHaveAttribute("aria-pressed", "true");
  await expect(lesson.locator("#cap")).toBeVisible();
  await expect.poll(setting).toBe("off");
  // The page around the lesson makes room for all of it: the buttons under the board are never cut off.
  await expect.poll(() => lesson.evaluate(() => document.querySelector(".ctl")!.getBoundingClientRect().bottom <= innerHeight)).toBe(true);
  await page.waitForTimeout(500);
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-lesson-sound-off.png", fullPage: true });

  // The next time a lesson opens it is off from the start, and it says so.
  await page.reload();
  lesson = await lessonFrame(page, stored.id);
  await expect(lesson.locator("#snd")).toHaveAttribute("aria-pressed", "false");
  await expect(lesson.locator("#psub")).toContainText("Sound is off, so the words will show.");
  await lesson.locator("#snd").click();
  await expect.poll(setting).toBe("on");
  // Turned off in the puzzles, it is off here too, also on a laptop.
  await page.evaluate(() => localStorage.setItem("sidekick-puzzle-sound", "off"));
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.reload();
  lesson = await lessonFrame(page, stored.id);
  await expect(lesson.locator("#snd")).toHaveAttribute("aria-pressed", "false");
  await page.screenshot({ path: "/tmp/sidekick-screens/laptop-lesson-sound-off.png", fullPage: true });
});

test("a child who misses three times is shown the answer and the lesson goes on", async ({ page, context }) => {
  test.setTimeout(150_000);
  const family = await createFamily(context);
  const uploadId = await uploadWork(page, "game-math-work.png");
  const stored = await readAndStoreLesson(family.kid.id, uploadId);
  await page.goto(`/kid/lessons/${stored.id}`);
  const lesson = await lessonFrame(page, stored.id);
  await lesson.locator("#go").click();
  await lesson.locator("#segs .seg").last().click();
  const miss = lesson.locator('#card button.ntile[data-v="16"]');
  await expect(miss).toBeVisible({ timeout: 60_000 });
  const show = lesson.getByRole("button", { name: "Show me", exact: true });
  for (let tries = 0; tries < 3; tries++) {
    await expect(show).toHaveCount(0);
    await miss.click();
    await page.waitForTimeout(500);
  }
  await expect(show).toBeVisible();
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-lesson-show-me.png", fullPage: true });
  await show.click();
  await expect(lesson.locator("#card")).toContainText("Here it is:");
  await expect(lesson.locator("#card")).toContainText("15");
  await tryAlone(lesson);
  // The lesson ends in a way that is true: the child stuck with it.
  await expect(lesson.locator("#card")).toContainText("All done! You stuck with it.", { timeout: 60_000 });
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-lesson-shown-end.png", fullPage: true });
});

test("a page a parent sends in waits for the child with its lesson, and the parent sees what was made", async ({ page, context }) => {
  test.setTimeout(180_000);
  const family = await createFamily(context);
  await enterParent(page, context, "Work");
  const sent = page.waitForResponse((response) => response.url().endsWith(`/api/learning/parent/${family.kid.id}/uploads`) && response.request().method() === "POST");
  await page.getByLabel("Upload work", { exact: true }).setInputFiles(path.join(process.cwd(), "fixtures/pages/game-math-work.png"));
  const uploadId = (await (await sent).json()).id as string;
  // Wait for the page to be read (its checking is done by the fixture below).
  await expect
    .poll(async () => Boolean((await (await context.request.get(`/api/learning/parent/${family.kid.id}/uploads/${uploadId}`)).json()).extraction), { timeout: 30_000 })
    .toBe(true);

  // The child already hears about it while it is being looked at.
  await mutate(context.request, "/api/session/kid", { profileId: family.kid.id });
  await page.goto("/kid");
  await expect(page.getByRole("heading", { name: "Your grown-up added a page", exact: true })).toBeVisible();
  await expect(page.getByText("We’re looking at it now.", { exact: true })).toBeVisible();
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-home-added-soon.png", fullPage: true });
  const stored = await readAndStoreLesson(family.kid.id, uploadId);

  // Nobody reloads anything: the lesson shows up on the card, once.
  const card = page.getByRole("link", { name: /Your grown-up added a page/ });
  await expect(card).toContainText(`Here’s a lesson from it: ${stored.title}`, { timeout: 30_000 });
  await page.reload();
  await expect(card).toBeVisible();
  await expect(page.getByText(stored.title)).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-home-added.png", fullPage: true });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.screenshot({ path: "/tmp/sidekick-screens/laptop-home-added.png", fullPage: true });
  await page.setViewportSize({ width: 375, height: 667 });

  // The parent's Work page says what was made, with a link to it.
  await enterParent(page, context, "Work");
  const made = page.getByRole("list", { name: "Made for Alex", exact: true });
  await expect(made.getByRole("link", { name: "Lesson ready for Alex", exact: true })).toHaveAttribute("href", `/parent/lessons/${family.kid.id}/${stored.id}`);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-parent-made.png", fullPage: true });
});

test("the parent sees how many lessons are left today", async ({ page, context }) => {
  test.setTimeout(90_000);
  const family = await createFamily(context);
  let today: unknown = { limit: 5, made: 2, left: 3, tomorrow: false };
  await page.route(`**/api/lessons/parent/${family.kid.id}/history*`, (route) => route.fulfill({ status: 200, json: { enabled: true, lessons: [], today } }));
  for (const [state, line] of [
    [today, "3 of 5 new lessons left for your family today."],
    [{ limit: 5, made: 5, left: 0, tomorrow: true }, "5 of 5 lessons made for your family today. Alex’s next one will be ready tomorrow."],
    [{ limit: 5, made: 5, left: 0, tomorrow: false }, "5 of 5 lessons made for your family today. More tomorrow."],
    [{ limit: 5, made: 1, left: 0, tomorrow: false }, "No new lessons left for today. More tomorrow."],
  ] as const) {
    today = state;
    await enterParent(page, context, "Lessons");
    await expect(page.getByText(line, { exact: true })).toBeVisible();
  }
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-parent-lessons-today.png", fullPage: true });
});

test("puzzles finished after today's lessons are used up say the next one comes tomorrow", async ({ page, context }) => {
  await createFamily(context);
  await page.route("**/api/practice/kid/tests/finished-set/results", (route) =>
    route.fulfill({
      status: 200,
      json: {
        id: "finished-set", kind: "topic", score: 4, total: 10, topic: "Equal groups", knows: [], learnNext: null,
        lesson: { state: "tomorrow", topic: "Equal groups", id: null }, game: null,
        more: { topicId: "3.OA.A.1", topic: "Equal groups", easier: false },
      },
    }),
  );
  await page.goto("/kid/practice/test/finished-set/done");
  await expect(page.getByRole("heading", { name: "Your next lesson will be ready tomorrow.", exact: true })).toBeVisible();
  await expect(page.getByText(/making you a lesson/i)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Do 10 more", exact: true })).toBeVisible();   // something else to do
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-practice-tomorrow.png", fullPage: true });
});

test("a lesson opens by looking back, its hints do something, and a step can start over", async ({ page, context }) => {
  test.setTimeout(150_000);
  const family = await createFamily(context);
  await page.setViewportSize({ width: 390, height: 844 });
  const uploadId = await uploadWork(page, "game-math-work.png");
  const stored = await readAndStoreLesson(family.kid.id, uploadId);
  await page.goto(`/kid/lessons/${stored.id}?from=home`);
  const lesson = await lessonFrame(page, stored.id);

  // Which problem it is, what the child said, and what went wrong, before anything plays.
  await expect(lesson.locator("#look")).toBeVisible();
  await expect(lesson.locator("#lookq")).toContainText("Area of a 5 by 3 rectangle");
  await expect(lesson.locator("#looksaid")).toHaveText(/You said\s*16/);
  await expect(lesson.locator("#lookwhat")).not.toBeEmpty();
  await page.waitForTimeout(500);
  expect(await lesson.evaluate(() => document.querySelector("#go")!.getBoundingClientRect().bottom <= document.querySelector("#board")!.getBoundingClientRect().bottom)).toBe(true);
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-lesson-look-back.png", fullPage: true });

  await lesson.locator("#go").click();
  await expect(lesson.locator("#look")).toBeHidden();
  await lesson.locator("#segs .seg.kid").nth(1).click();
  const hint = lesson.locator("#card .hint"), over = lesson.locator("#over");
  await expect(hint).toBeVisible({ timeout: 60_000 });
  await expect(over).toBeVisible();
  const turn = await lesson.locator("#card .q").innerText();
  // The first press points or takes wrong answers away; the next ones do more, and Show me is always the last.
  await hint.click();
  await expect(lesson.locator(".litup, .gone2").first()).toBeVisible();
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-lesson-hint.png", fullPage: true });
  await over.click();
  await expect(lesson.locator(".litup, .gone2")).toHaveCount(0);
  await expect(hint).toHaveText("Hint");
  await expect(lesson.locator("#card .q")).toHaveText(turn, { useInnerText: true });
  // Which one was it again? The chip over the board says so at any time.
  await lesson.locator("#chip").click();
  await expect(lesson.locator("#whichsaid")).toHaveText("You said 16.");
  await lesson.locator("#chip").click();
  for (let press = 0; press < 4 && (await lesson.locator("#card .q").innerText().catch(() => "")) === turn; press += 1) {
    await hint.click({ timeout: 5_000 }).catch(() => undefined);
    await page.waitForTimeout(1_500);
  }
  await expect(lesson.locator("#card .q")).not.toHaveText(turn, { timeout: 30_000 });

  for (const [width, height, name] of [[1280, 800, "laptop"], [844, 390, "sideways"], [667, 375, "small-sideways"]] as const) {
    await page.setViewportSize({ width, height });
    await page.reload();
    const again = await lessonFrame(page, stored.id);
    await expect(again.locator("#look")).toBeVisible();
    await page.waitForTimeout(700);
    await page.screenshot({ path: `/tmp/sidekick-screens/${name}-lesson-look-back.png`, fullPage: true });
    await again.locator("#go").click();
    await again.locator("#segs .seg.kid").nth(1).click();
    await expect(again.locator("#card .hint")).toBeVisible({ timeout: 60_000 });
    await page.waitForTimeout(700);
    await page.screenshot({ path: `/tmp/sidekick-screens/${name}-lesson-turn.png` });
  }
});

test("a stuck child sees another way, comes back to the very same step, and it is never a miss", async ({ page, context }) => {
  test.setTimeout(150_000);
  const family = await createFamily(context);
  await page.setViewportSize({ width: 390, height: 844 });
  const uploadId = await uploadWork(page, "game-math-work.png");
  const stored = await readAndStoreLesson(family.kid.id, uploadId);
  // These tests have no model, so the button would be hidden and the first look would be too quick to see the wait.
  await page.route(`**/api/lessons/kid/${stored.id}/frame`, async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/"another":\s*false/, '"another": true');
    await route.fulfill({ response, body });
  });
  const asked: { ask: string; seen: number }[] = [];
  await page.route(`**/api/lessons/kid/${stored.id}/another`, async (route) => {
    asked.push(route.request().postDataJSON());
    const response = await route.fetch();
    await route.fulfill({ response, json: { ...(await response.json()), state: "making", messageToken: null } });
  });
  await page.goto(`/kid/lessons/${stored.id}?from=home`);
  const lesson = await lessonFrame(page, stored.id);
  await lesson.locator("#go").click();
  await lesson.locator("#segs .seg").last().click();
  const button = lesson.getByRole("button", { name: "Show me another way" });
  await expect(button).toBeVisible({ timeout: 60_000 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-lesson-another-button.png", fullPage: true });
  await button.click();

  // A friendly wait, with a way back at any time.
  const over = page.getByRole("region", { name: "Another way to see it", exact: true });
  await expect(over.getByText("Your step is right where you left it.")).toBeVisible();
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-lesson-another-wait.png", fullPage: true });
  await over.getByRole("button", { name: "Back to my step", exact: true }).click();
  await expect(over).toHaveCount(0);
  await expect(lesson.locator("#card .q")).toContainText("How many squares inside?");

  // This time the child watches it. The lesson waits underneath, on the same step.
  await button.click();
  await expect(over.locator("iframe")).toBeVisible({ timeout: 20_000 });
  const way = () => page.frames().find((item) => item.url().includes("/another/"));
  await expect.poll(() => Boolean(way())).toBe(true);
  expect(await over.locator("iframe").getAttribute("sandbox")).toBe("allow-scripts");
  const begin = way()!.locator("#go");
  if (await begin.isVisible()) await begin.click();
  await expect(way()!.locator("#board")).toContainText("2×4=8", { timeout: 30_000 });
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-lesson-another-way.png", fullPage: true });
  await way()!.getByRole("button", { name: "Back to my step" }).click({ timeout: 60_000 });
  await expect(over).toHaveCount(0);
  await expect(lesson.locator("#card .q")).toContainText("How many squares inside?");
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-lesson-another-back.png", fullPage: true });
  expect(asked.map((entry) => [entry.ask, entry.seen])).toEqual([["How many squares inside?", 0], ["How many squares inside?", 0]]);

  // The same step is answered right with no miss before it. Asking is kept beside it, as what it is.
  const finished = page.waitForRequest((request) => request.url().endsWith(`/${stored.id}/finish`));
  await finishLesson(lesson);
  const turns = (await finished).postDataJSON().result.turns as { ask?: string; tries: number; another?: number }[];
  const step = turns.find((turn) => turn.another);
  expect(step).toMatchObject({ another: 2, tries: 0 });
});
