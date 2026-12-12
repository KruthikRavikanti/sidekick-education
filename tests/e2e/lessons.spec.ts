import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";
import { test, expect, type Frame, type Page } from "@playwright/test";
import { createFamily } from "./helpers";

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
  return uploadId;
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
  await lesson.locator('#card button.ntile[data-v="15"]').click({ timeout: 60_000 });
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
  await expect(page.getByRole("link", { name: "Done for today", exact: true })).toBeVisible();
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
  await again!.locator('#card button.ntile[data-v="15"]').click({ timeout: 60_000 });
  await again!.getByRole("button", { name: "Keep going", exact: true }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Play the game", exact: true }).click();
  await expect(page).toHaveURL(/\/kid\/games\/[0-9a-f]+$/);
  await expect(page.locator("iframe.game-frame")).toBeVisible();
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
