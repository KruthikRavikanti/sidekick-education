import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";
import { test, expect, type BrowserContext, type Frame, type Page } from "@playwright/test";
import { createFamily, mutate, PIN } from "./helpers";

const execute = promisify(execFile);

type Loaded = { skill: string; title: string; slug: string; statuses: string[] };

// Finish reading the uploaded test page (the skill decision is synthetic) and load the game for its skill.
async function readAndLoadGame(kidId: string, uploadId: string, status: "waiting" | "approved") {
  const database = process.env.SIDEKICK_E2E_DATABASE_URL;
  expect(database, "Playwright must provide its isolated database URL").toBeTruthy();
  const { stdout } = await execute("backend/.venv/bin/python", [
    "tests/e2e/game_play_fixture.py",
    database!,
    kidId,
    uploadId,
    status,
  ]);
  return JSON.parse(stdout) as Loaded;
}

async function froggyFixture(kidId: string, uploadId?: string) {
  const database = process.env.SIDEKICK_E2E_DATABASE_URL;
  expect(database, "Playwright must provide its isolated database URL").toBeTruthy();
  const { stdout } = await execute("backend/.venv/bin/python", [
    "tests/e2e/froggy_fixture.py", database!, kidId,
    ...(uploadId ? ["complete", uploadId] : ["seed"]),
  ]);
  return JSON.parse(stdout) as { id?: string; title: string; skill: string };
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

async function enterParent(page: Page, context: BrowserContext) {
  await mutate(context.request, "/api/session/picker");
  await page.goto("/profiles");
  await page.getByRole("button", { name: /Parent.*PIN protected/ }).click();
  await page.getByLabel("Parent PIN", { exact: true }).fill(PIN);
  await page.getByRole("button", { name: "Enter parent mode", exact: true }).click();
  await expect(page).toHaveURL(/\/parent\/dashboard$/);
}

async function enterKid(context: BrowserContext, kidId: string) {
  await mutate(context.request, "/api/session/picker");
  const response = await mutate(context.request, "/api/session/kid", { profileId: kidId });
  expect(response.ok(), await response.text()).toBeTruthy();
}

type Action =
  | { type: "wait"; ms: number }
  | { type: "click"; at: { x: number; y: number } }
  | { type: "drag"; from: { x: number; y: number }; to: { x: number; y: number } };

// Plays the open game from start to finish with real taps and drags on the page, the way a child would.
// The kit says where the pieces are; nothing reaches into the game to mark it solved.
async function playToTheEnd(page: Page) {
  const element = page.locator("iframe.game-frame");
  await expect(element).toBeVisible();
  // The frame is locked: scripts only, no same-origin access, no forms, no popups.
  expect(await element.getAttribute("sandbox")).toBe("allow-scripts");
  let frame: Frame | undefined;
  await expect
    .poll(() => {
      frame = page.frames().find((item) => item.url().includes("/frame"));
      return Boolean(frame);
    })
    .toBe(true);
  const game = frame!;
  await game.waitForFunction(() => {
    const kit = (window as unknown as { __SK?: { manifest: () => unknown } }).__SK;
    return Boolean(kit && kit.manifest());
  });
  // Inside the frame there is no cookie, no storage and no network.
  const inside = await game.evaluate(async () => {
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

  const box = async () => (await element.boundingBox())!;
  const view = async () => {
    await element.evaluate((node) => node.scrollIntoView({ block: "start" }));
    await page.evaluate(() => window.scrollBy(0, -70));
    await page.waitForTimeout(200);
  };
  const tap = async (id: string) => {
    const point = await game.evaluate((key) => {
      const node = document.querySelector(`[data-sk-id="${key}"]`)!;
      node.scrollIntoView({ block: "nearest" });
      const rect = node.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    }, id);
    const frameBox = await box();
    await page.mouse.click(frameBox.x + point.x, frameBox.y + point.y);
    await page.waitForTimeout(350);
  };
  const act = async (step: unknown) => {
    const actions = (await game.evaluate(
      (value) => (window as unknown as { __SK: { plan: (step: unknown) => unknown } }).__SK.plan(value),
      step,
    )) as Action[];
    const frameBox = await box();
    for (const action of actions) {
      if (action.type === "wait") await page.waitForTimeout(action.ms);
      else if (action.type === "click") {
        await page.mouse.click(frameBox.x + action.at.x, frameBox.y + action.at.y);
        await page.waitForTimeout(140);
      } else {
        await page.mouse.move(frameBox.x + action.from.x, frameBox.y + action.from.y);
        await page.mouse.down();
        await page.mouse.move(
          frameBox.x + (action.from.x + action.to.x) / 2,
          frameBox.y + (action.from.y + action.to.y) / 2 - 8,
          { steps: 6 },
        );
        await page.mouse.move(frameBox.x + action.to.x, frameBox.y + action.to.y, { steps: 8 });
        await page.mouse.up();
        await page.waitForTimeout(260);
      }
    }
  };

  await view();
  await tap("sk-start");
  const rounds = (await game.evaluate(
    () => (window as unknown as { __SK: { manifest: () => { rounds: { autoCheck?: boolean }[] } } }).__SK.manifest().rounds,
  )) as { autoCheck?: boolean }[];
  expect(rounds.length).toBeGreaterThanOrEqual(3);
  for (let index = 0; index < rounds.length; index += 1) {
    await view();
    await page.waitForTimeout(500);
    const steps = (await game.evaluate(
      () => (window as unknown as { __SK: { steps: (kind: string) => unknown[] } }).__SK.steps("solution"),
    )) as unknown[];
    for (const step of steps) await act(step);
    if (!rounds[index].autoCheck) await tap("sk-check");
    await expect
      .poll(() =>
        game.evaluate(() => (window as unknown as { __SK: { state: () => { solved: boolean } } }).__SK.state().solved),
      )
      .toBe(true);
    await tap("sk-check");
  }
  return rounds.length;
}

test("the card changes to the game by itself once the game is approved", async ({ page, context }) => {
  test.setTimeout(90_000);
  const family = await createFamily(context);
  const uploadId = await uploadWork(page, "game-ela-work.png");
  const loaded = await readAndLoadGame(family.kid.id, uploadId, "waiting");
  expect(loaded.statuses).toEqual(["verified"]);
  const soon = page.getByRole("region", { name: "A game is on the way", exact: true });
  await expect(soon).toBeVisible({ timeout: 20_000 });
  await expect(soon.getByRole("heading", { name: "A new game is waiting for a grown-up to try it." })).toBeVisible();
  await expect(page.locator(".kid-results-hero").getByText("Sidekick is making a game from your work. While you wait, peek at your page below.", { exact: true })).toBeVisible();
  // A reviewer approves it while the child's page stays open. Nobody reloads anything.
  await readAndLoadGame(family.kid.id, uploadId, "approved");
  const card = page.getByRole("region", { name: "A game for this skill", exact: true });
  await expect(card).toBeVisible({ timeout: 30_000 });
  await expect(card.getByRole("heading", { name: loaded.title, exact: true })).toBeVisible();
  await expect(soon).toHaveCount(0);
  await expect(page.locator(".kid-results-hero").getByText("Sidekick turned your work into a game. Play it first, then peek at your page below.", { exact: true })).toBeVisible();
  await page.screenshot({ path: "/tmp/sidekick-screens/mobile-ready-game-results.png", fullPage: true });
  await page.setViewportSize({ width: 1280, height: 900 });
  const playButton = await card.getByRole("button", { name: "Play", exact: true }).boundingBox();
  const skillPill = await card.locator(".game-suggestion-skill").boundingBox();
  expect(playButton).not.toBeNull();
  expect(skillPill).not.toBeNull();
  expect(Math.abs((playButton!.y + playButton!.height / 2) - (skillPill!.y + skillPill!.height / 2))).toBeLessThan(2);
  await page.screenshot({ path: "/tmp/sidekick-screens/desktop-ready-game-results.png", fullPage: true });
});

test("a waiting game stays hidden until a parent approves it, then the child plays it to the end and the parent sees it", async ({
  page,
  context,
}) => {
  test.setTimeout(120_000);
  const family = await createFamily(context);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  // The child uploads one page. Sidekick reads it and finds the skill.
  const uploadId = await uploadWork(page, "game-math-work.png");
  await expect(page.getByText("How many 1/4 pieces make 3/4?", { exact: true })).toBeVisible();
  const loaded = await readAndLoadGame(family.kid.id, uploadId, "waiting");
  expect(loaded).toMatchObject({ skill: "3.NF.A.1-2", title: "Froggy's Bridge" });
  expect(loaded.statuses).toEqual(["verified"]);

  // The game exists but nobody has approved it, so the child cannot play it yet.
  const soon = page.getByRole("region", { name: "A game is on the way", exact: true });
  await expect(soon).toBeVisible({ timeout: 20_000 });
  await expect(soon.getByRole("button")).toHaveCount(0);
  await expect(page.getByRole("region", { name: "A game for this skill", exact: true })).toHaveCount(0);
  const refused = await mutate(context.request, "/api/games/kid/start", {
    uploadId,
    idempotencyKey: crypto.randomUUID(),
  });
  expect(refused.status()).toBe(409);

  // A parent plays it in the review page and approves it.
  await enterParent(page, context);
  await page.getByRole("button", { name: "Games", exact: true }).click();
  // The link counts every game waiting for review, in this family's queue and the shared library alike.
  await page.getByRole("link", { name: /^Review games \(\d+\)$/ }).click();
  await expect(page).toHaveURL(/\/parent\/games$/);
  const list = page.getByRole("navigation", { name: "Games" });
  await list.getByLabel("Search games").fill(loaded.skill);
  await list.getByRole("button", { name: /Froggy's Bridge/ }).click();
  await expect(page.getByRole("heading", { name: "Froggy's Bridge", level: 2 })).toBeVisible();
  await expect(page.locator("iframe").first()).toBeVisible();
  await page.getByRole("button", { name: "Approve for kids" }).click();
  await expect(page.getByText("Live for kids")).toBeVisible();

  // Back as the child, the same page now leads to the game.
  await enterKid(context, family.kid.id);
  const again = await uploadWork(page, "game-math-work.png");
  expect(again).toBe(uploadId);
  const card = page.getByRole("region", { name: "A game for this skill", exact: true });
  await expect(card).toBeVisible({ timeout: 20_000 });
  await expect(card.getByRole("heading", { name: "Froggy's Bridge", exact: true })).toBeVisible();
  await expect(card.getByText("Know a/b is a copies of 1/b", { exact: true })).toBeVisible();
  await card.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page).toHaveURL(/\/kid\/games\/[0-9a-f]+$/);
  const runId = page.url().split("/").pop()!;
  await expect(page.getByRole("heading", { name: "Froggy's Bridge", level: 1 })).toBeVisible();

  const rounds = await playToTheEnd(page);
  expect(rounds).toBe(4);
  await expect
    .poll(async () => (await (await context.request.get(`/api/games/kid/runs/${runId}`)).json()).status)
    .toBe("completed");
  const run = await (await context.request.get(`/api/games/kid/runs/${runId}`)).json();
  expect(run.result.solo).toMatchObject({ solved: true, firstTry: true, attempts: 1 });

  // The child cannot read another family's history or the review queue.
  expect((await context.request.get(`/api/games/parent/${family.kid.id}/history`)).status()).toBe(403);
  expect((await context.request.get("/api/games/review")).status()).toBe(403);

  // The parent sees what was played. One game, even done well, does not move a skill: that takes two different days.
  await enterParent(page, context);
  await page.getByRole("button", { name: "Games", exact: true }).click();
  const history = page.locator(".game-history");
  await expect(history.getByText("Froggy's Bridge", { exact: true })).toBeVisible();
  await expect(history.getByText("Got the last round on the first try")).toBeVisible();
  await expect(history.getByRole("link", { name: "Review games" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Alex’s games.", level: 1 })).toBeVisible();
  await expect(page.getByLabel("Games so far").locator("dd")).toHaveText(["1", "1"]);

  // The skill map ties it together: the skill the page showed, what was noticed, and the game played for it.
  await page.getByRole("button", { name: "Skill map", exact: true }).click();
  const area = page.getByRole("button", { name: /^Fractions/ });
  await expect(area).toHaveAttribute("aria-pressed", "true");
  await expect(area).toContainText("1 needs support");
  const skill = page.locator(".skill-map-panel .skill-card").first();
  await expect(skill.getByRole("heading", { name: "Know a/b is a copies of 1/b", exact: true })).toBeVisible();
  await expect(skill.getByText("Needs support", { exact: true })).toBeVisible();
  await expect(skill.locator(".skill-story-played")).toHaveText(/Froggy's Bridge\. Got the last round on the first try\./);
  // One game done well did not move the skill yet. It has to be shown on two different days, in games or newer work.
  await expect(page.getByLabel("Skill picture").locator("dd")).toHaveText(["1", "0", /^\d+$/]);
  expect(pageErrors).toEqual([]);
});

test("a reading and words page leads to its own game", async ({ page, context }) => {
  test.setTimeout(120_000);
  const family = await createFamily(context);
  const uploadId = await uploadWork(page, "game-ela-work.png");
  const loaded = await readAndLoadGame(family.kid.id, uploadId, "approved");
  expect(loaded.skill).toBe("L.3.1-2");
  const card = page.getByRole("region", { name: "A game for this skill", exact: true });
  await expect(card).toBeVisible({ timeout: 20_000 });
  await expect(card.getByRole("heading", { name: loaded.title, exact: true })).toBeVisible();
  await card.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page).toHaveURL(/\/kid\/games\/[0-9a-f]+$/);
  await expect(page.getByText("READING & WORDS · A SIDEKICK GAME")).toBeVisible();
  const runId = page.url().split("/").pop()!;

  // Leaving and coming back picks the same game up again instead of starting a second one.
  await uploadWork(page, "game-ela-work.png");
  await expect(card.getByRole("button", { name: "Keep playing", exact: true })).toBeVisible({ timeout: 20_000 });
  await card.getByRole("button", { name: "Keep playing", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/kid/games/${runId}$`));

  await playToTheEnd(page);
  await expect
    .poll(async () => (await (await context.request.get(`/api/games/kid/runs/${runId}`)).json()).status)
    .toBe("completed");
  // "All done" offers the next step: play again, or done for today.
  const frame = page.frames().find((item) => item.url().includes("/frame"))!;
  const done = await frame.evaluate(() => {
    const node = document.querySelector('[data-sk-id="sk-done"]')!;
    node.scrollIntoView({ block: "nearest" });
    const rect = node.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  });
  const box = (await page.locator("iframe.game-frame").boundingBox())!;
  await page.mouse.click(box.x + done.x, box.y + done.y);
  const next = page.locator(".game-next");
  await expect(next.getByRole("heading", { name: "Nice playing! What next?" })).toBeVisible();
  // This child's work has pointed at one skill so far, so there is no other game to offer.
  await expect(next.getByRole("button", { name: /^Next game:/ })).toHaveCount(0);
  await expect(next.getByRole("link", { name: "Done for today", exact: true })).toHaveAttribute("href", "/kid");
  await next.getByRole("button", { name: "Play again", exact: true }).click();
  await expect.poll(() => page.url().split("/").pop()).not.toBe(runId);
  await expect(page).toHaveURL(/\/kid\/games\/[0-9a-f]+$/);
  const secondRun = page.url().split("/").pop()!;
  await expect(page.locator("iframe.game-frame")).toBeVisible();

  // Home now offers the game straight away, with no new upload, and says nothing about how the skill is going.
  await page.goto("/kid");
  const practice = page.getByRole("region", { name: "Keep practicing", exact: true });
  await expect(practice).toBeVisible();
  await expect(practice.getByRole("button")).toHaveCount(1);
  await expect(practice).not.toContainText(/needs support|on track|not enough/i);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  // The game left half played is picked up again.
  await practice.getByRole("button", { name: new RegExp(loaded.title) }).click();
  await expect(page).toHaveURL(new RegExp(`/kid/games/${secondRun}$`));
});

test("Froggy is playable before skill analysis and the upload game appears alongside it", async ({ page, context }) => {
  test.setTimeout(150_000);
  const family = await createFamily(context);
  await froggyFixture(family.kid.id);
  let phase: "analysis" | "building" | "ready" = "analysis";
  let generatedRequests = 0;
  await page.route("**/api/games/kid/suggestion?*", async (route) => {
    generatedRequests += 1;
    if (phase === "ready") return route.continue();
    await route.fulfill({
      status: 200,
      json: {
        enabled: true, state: phase === "analysis" ? "none" : "building",
        reason: phase === "analysis" ? "analysis_pending" : null,
        targetSkill: phase === "analysis" ? null : { id: "L.3.1-2", name: "Plural nouns", subject: "ela" },
        game: null, canRequest: false, runId: null, forHomework: true, approval: true,
      },
    });
  });
  const uploadId = await uploadWork(page, "game-ela-work.png");
  const starter = page.getByRole("region", { name: "A game to play now", exact: true });
  const pending = page.getByRole("region", { name: "A game is on the way", exact: true });
  await expect(starter.getByRole("heading", { name: "Froggy's Bridge", exact: true })).toBeVisible();
  await expect(starter.getByRole("button", { name: "Play", exact: true })).toBeEnabled();
  await expect(pending.getByRole("heading", { name: "Sidekick is finding the skills on your page.", exact: true })).toBeVisible();
  const upload = await (await context.request.get(`/api/learning/kid/uploads/${uploadId}`)).json();
  expect(upload.state).not.toBe("completed");
  expect(upload.extraction.worksheet.subject).toBe("ela");
  expect(upload.answers.every((answer: unknown) => answer === null)).toBe(true);

  phase = "building";
  await expect(pending.getByRole("heading", { name: "Sidekick is making a game from your work.", exact: true })).toBeVisible();
  await expect(starter.getByRole("heading", { name: "Froggy's Bridge", exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: "/tmp/sidekick-screens/froggy-and-building-game.png", fullPage: true });
  await starter.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page).toHaveURL(/\/kid\/games\/[0-9a-f]+$/);
  const starterRunId = page.url().split("/").pop()!;
  const starterRun = await (await context.request.get(`/api/games/kid/runs/${starterRunId}`)).json();
  expect(starterRun.targetSkill.id).toBe("3.NF.A.1-2");
  expect(starterRun.uploadId).toBe(uploadId);

  // Complete the controlled provider boundary while the child is playing, with
  // no results-page component mounted to request or poll for a new game.
  const requestsBeforeCompletion = generatedRequests;
  const generated = await froggyFixture(family.kid.id, uploadId);
  phase = "ready";
  expect(generatedRequests).toBe(requestsBeforeCompletion);
  expect(await playToTheEnd(page)).toBe(4);
  await expect.poll(async () => (await (await context.request.get(`/api/games/kid/runs/${starterRunId}`)).json()).status).toBe("completed");

  expect(await uploadWork(page, "game-ela-work.png")).toBe(uploadId);
  const generatedCard = page.getByRole("region", { name: "A game for this skill", exact: true });
  await expect(starter.getByRole("heading", { name: "Froggy's Bridge", exact: true })).toBeVisible();
  await expect(generatedCard.getByRole("heading", { name: generated.title, exact: true })).toBeVisible();
  await expect(page.locator(".game-suggestion")).toHaveCount(2);
  await generatedCard.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page).toHaveURL(/\/kid\/games\/[0-9a-f]+$/);
  const generatedRunId = page.url().split("/").pop()!;
  expect(generatedRunId).not.toBe(starterRunId);
  await playToTheEnd(page);
  await expect.poll(async () => (await (await context.request.get(`/api/games/kid/runs/${generatedRunId}`)).json()).status).toBe("completed");
  await enterParent(page, context);
  const history = await (await context.request.get(`/api/games/parent/${family.kid.id}/history`)).json();
  expect(history.runs).toEqual(expect.arrayContaining([
    expect.objectContaining({ id: starterRunId, title: "Froggy's Bridge", targetSkill: expect.objectContaining({ id: "3.NF.A.1-2" }), solo: expect.objectContaining({ solved: true }) }),
    expect.objectContaining({ id: generatedRunId, title: generated.title, targetSkill: expect.objectContaining({ id: "L.3.1-2" }), solo: expect.objectContaining({ solved: true }) }),
  ]));
});

test("a transient game lookup and a ready request race recover without hiding Froggy", async ({ page, context }) => {
  const family = await createFamily(context);
  await froggyFixture(family.kid.id);
  let lookups = 0;
  let builds = 0;
  const suggestion = {
    enabled: true, reason: null, runId: null, approval: true, forHomework: true,
    targetSkill: { id: "L.3.1-2", name: "Plural nouns", subject: "ela" },
  };
  await page.route("**/api/games/kid/suggestion?*", async (route) => {
    lookups += 1;
    if (lookups === 1) {
      return route.fulfill({ status: 503, json: { error: { code: "synthetic_unavailable", message: "Try again." } } });
    }
    await route.fulfill({ status: 200, json: lookups === 2
      ? { ...suggestion, state: "none", canRequest: true, game: null }
      : { ...suggestion, state: "ready", canRequest: false, game: { id: "synthetic-ready-game", title: "Fresh Forest Words", emoji: "🌲", premise: "Build plural words to open a path through the forest." } },
    });
  });
  await page.route("**/api/games/kid/request", async (route) => {
    builds += 1;
    await route.fulfill({ status: 200, json: { queued: false, state: "ready" } });
  });
  await uploadWork(page, "game-ela-work.png");
  const starter = page.getByRole("region", { name: "A game to play now", exact: true });
  await expect(starter.getByRole("heading", { name: "Froggy's Bridge", exact: true })).toBeVisible();
  const generated = page.getByRole("region", { name: "A game for this skill", exact: true });
  await expect(generated.getByRole("heading", { name: "Fresh Forest Words", exact: true })).toBeVisible();
  await expect(starter.getByRole("button", { name: "Play", exact: true })).toBeEnabled();
  expect(lookups).toBeGreaterThanOrEqual(3);
  expect(builds).toBe(1);
});

test("an upload without a matched skill still offers Froggy while keeping the reading available", async ({ page, context }) => {
  const family = await createFamily(context);
  await froggyFixture(family.kid.id);
  let asked = 0;
  await page.route("**/api/games/kid/suggestion?*", async (route) => {
    asked += 1;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        enabled: true,
        state: "none",
        reason: "no_supported_skill",
        targetSkill: null,
        game: null,
        canRequest: false,
        runId: null,
      }),
    });
  });
  await uploadWork(page, "game-math-work.png");
  await expect(page.getByText("How many 1/4 pieces make 3/4?", { exact: true })).toBeVisible();
  await expect.poll(() => asked).toBeGreaterThan(0);
  await expect(page.getByRole("region", { name: "A game for this skill", exact: true })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "A game from your page", exact: true }).getByRole("heading", { name: "We couldn’t find a skill for a new game.", exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: "A game to play now", exact: true }).getByRole("heading", { name: "Froggy's Bridge", exact: true })).toBeVisible();
  // Nothing from the removed activity flow is requested or shown.
  await expect(page.getByRole("region", { name: "Suggested learning activity" })).toHaveCount(0);
});

test("the next game button shows loading, ignores a second tap, and opens the child's game", async ({ page, context }) => {
  const family = await createFamily(context);
  const uploadId = await uploadWork(page, "game-math-work.png");
  const loaded = await readAndLoadGame(family.kid.id, uploadId, "approved");
  let requests = 0;
  let release!: () => void;
  const ready = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/api/games/kid/next", async (route) => {
    requests += 1;
    // Keep the real server's response, but hold delivery so the loading state can be checked.
    const response = await route.fetch();
    await ready;
    await route.fulfill({ response });
  });
  await page.goto("/kid");
  const welcome = page.locator(".kid-welcome");
  await expect(welcome.getByText("What do you want to do today?", { exact: true })).toBeVisible();
  await expect(welcome.locator(".account-eyebrow")).toHaveCount(0);
  const button = welcome.getByRole("button", { name: "Play my next game", exact: true });
  const bounds = (await button.boundingBox())!;
  try {
    await button.click();
    await expect(welcome.getByRole("button", { name: "Finding your game…", exact: true })).toBeDisabled();
    await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    await expect.poll(() => requests).toBe(1);
  } finally {
    release();
  }
  await expect(page).toHaveURL(/\/kid\/games\/[0-9a-f]+$/);
  await expect(page.getByRole("heading", { name: loaded.title, level: 1 })).toBeVisible();
  await expect(page.locator("iframe.game-frame")).toBeVisible();
  const runId = page.url().split("/").pop()!;
  const run = await (await context.request.get(`/api/games/kid/runs/${runId}`)).json();
  expect(run.targetSkill.id).toBe(loaded.skill);
  expect(requests).toBe(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("link", { name: "Back", exact: true }).click();
  await expect(page).toHaveURL(/\/kid$/);
  await expect(button).toBeEnabled();
  await button.click();
  await expect(page).toHaveURL(new RegExp(`/kid/games/${runId}$`));
  await expect(page.locator("iframe.game-frame")).toBeVisible();
  expect(requests).toBe(2);
});

test("the next game button explains when nothing is ready and lets the child try again", async ({ page, context }) => {
  await createFamily(context);
  await page.route("**/api/games/kid/next", (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ ready: false }),
  }));
  await page.goto("/kid");
  const welcome = page.locator(".kid-welcome");
  const button = welcome.getByRole("button", { name: "Play my next game", exact: true });
  await button.click();
  await expect(welcome.getByRole("status")).toHaveText("No new game yet. Snap a page and we'll make one!");
  await expect(button).toBeEnabled();
  await expect(page).toHaveURL(/\/kid$/);
  await expect(welcome).not.toContainText(/needs support|on track|not enough/i);
  const status = await welcome.getByRole("status").evaluate(node => {
    const style = getComputedStyle(node);
    return { size: style.fontSize, weight: style.fontWeight };
  });
  expect(status).toEqual({ size: "18px", weight: "700" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("the next game button gives a kind error and can retry", async ({ page, context }) => {
  await createFamily(context);
  let requests = 0;
  await page.route("**/api/games/kid/next", (route) => {
    requests += 1;
    return route.fulfill({
      status: requests === 1 ? 503 : 200,
      contentType: "application/json",
      body: JSON.stringify(requests === 1
        ? { error: { code: "synthetic_failure", message: "Needs support" } }
        : { ready: false }),
    });
  });
  await page.goto("/kid");
  const welcome = page.locator(".kid-welcome");
  const button = welcome.getByRole("button", { name: "Play my next game", exact: true });
  await button.click();
  await expect(welcome.getByRole("status")).toHaveText("Something went wrong. Try again in a moment.");
  await expect(button).toBeEnabled();
  await expect(welcome).not.toContainText(/needs support|on track/i);
  await button.click();
  await expect(welcome.getByRole("status")).toHaveText("No new game yet. Snap a page and we'll make one!");
  await expect(button).toBeEnabled();
  expect(requests).toBe(2);
});
