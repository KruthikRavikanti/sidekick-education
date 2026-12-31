import { test, expect, type Page } from "@playwright/test";
import { execFile } from "node:child_process";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { createFamily } from "./helpers";
import type { Extraction } from "../../lib/extraction";

const root = process.cwd();
const screenshots = "/tmp/sidekick-screens";
const execute = promisify(execFile);
let browserErrors: string[];

async function heicPhoto() {
  // Encode a synthetic worksheet, never a real child's photo. Chromium cannot
  // decode HEIC itself, so the preview must use the actual backend decoder.
  const { stdout } = await execute(
    path.join(root, "backend/.venv/bin/python"),
    [
      "-c",
      "import io,sys; from PIL import Image; from pillow_heif import register_heif_opener; register_heif_opener(); image=Image.open(sys.argv[1]).convert('RGB'); image.thumbnail((640,640)); output=io.BytesIO(); image.save(output,format='HEIF',quality=70); sys.stdout.buffer.write(output.getvalue())",
      path.join(root, "fixtures/pages/math-worksheet.png"),
    ],
    { encoding: "buffer", maxBuffer: 2 * 1024 * 1024 },
  );
  return stdout;
}

test.beforeEach(async ({ page, context }) => {
  browserErrors = [];
  page.on("pageerror", (error) => browserErrors.push(error.message));
  await createFamily(context);
  await page.goto("/kid/homework");
  await expect(page.getByText("Sample mode", { exact: true })).toHaveCount(0);
});

test.afterEach(() => {
  expect(browserErrors, "No uncaught browser errors").toEqual([]);
});

async function assertNoHorizontalOverflow(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
}

test("the upload page has one clear heading and keeps its photo and PDF guidance", async ({
  page,
}) => {
  const heading = page.getByRole("heading", {
    name: "Upload any of your work",
    level: 1,
    exact: true,
  });
  await expect(heading).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(heading).toHaveAttribute("tabindex", "-1");
  await expect(
    page.getByRole("heading", { name: "Snap the whole page.", exact: true }),
  ).toBeVisible();
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
    await page.setViewportSize(viewport);
    await expect(page.getByText("You can drop an image here, too.", { exact: true })).toBeVisible();
    await assertNoHorizontalOverflow(page);
  }
  await expect(page.locator(".file-types")).toBeVisible();
  await expect(page.locator(".file-types")).toHaveText(
    /^JPG, PNG, WebP, HEIC, HEIF, or PDF · Up to [0-9.]+ MB$/,
  );
  await expect(page.getByText("PHOTO OR PDF", { exact: true })).toHaveCount(0);
  await expect(page.locator(".step-dot")).toHaveText("1");
  await expect(page.locator(".card-topline > span").nth(1)).toHaveText("Start with your work");
  // Nothing sits under the upload card while a photo is chosen or read.
  await expect(page.getByText("Stored privately. A parent can delete uploads.", { exact: true })).toHaveCount(0);
  await assertNoHorizontalOverflow(page);
});

test("a PDF shows a preview of its first page and its page count, on the upload screen and while it is read", async ({ page }) => {
  // The server renders the preview; here it stands in with a picture of a page and a count of 3.
  const picture = await readFile(path.join(root, "fixtures/pages/math-worksheet.png"));
  const previews: string[] = [];
  await page.route("**/api/images/preview", async (route) => {
    previews.push(route.request().headers()["content-type"] ?? "");
    await route.fulfill({ status: 200, contentType: "image/png", headers: { "X-Sidekick-Pages": "3" }, body: picture });
  });
  // Reading is held, so the reading screen can be looked at.
  await page.route("**/api/learning/kid/uploads", () => new Promise(() => {}));
  await expect(page.getByText("Your learning sidekick", { exact: true })).toHaveCount(0);
  await page.getByLabel("Choose work image", { exact: true }).setInputFiles({
    name: "unit-test.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.7\n% a made-up PDF for the preview\n"),
  });
  const preview = page.getByRole("img", { name: "Preview of your selected work" });
  await expect(preview).toBeVisible();
  await expect.poll(() => preview.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByText("PDF ready", { exact: true })).toBeVisible();
  await expect(page.locator(".file-caption")).toContainText("unit-test.pdf · 3 pages");
  expect(previews).toHaveLength(1);
  expect(previews[0]).toContain("multipart/form-data");
  await mkdir(screenshots, { recursive: true });
  await page.screenshot({ path: path.join(screenshots, "pdf-preview.png"), fullPage: true });
  await page.getByRole("button", { name: "Read my work", exact: true }).click();
  await expect(page.getByRole("img", { name: "Work being read" })).toBeVisible();
  // While a PDF is read: its pages are counted, and the Read step is the one going now.
  await expect(page.locator(".reading-page-count")).toHaveText("Page 1 of 3");
  const steps = page.getByRole("list", { name: "Steps" }).getByRole("listitem");
  await expect(steps).toHaveText(["Read", "Check", "Learn", "Play"]);
  await expect(steps.nth(0)).toHaveAttribute("aria-current", "step");
  await page.screenshot({ path: path.join(screenshots, "pdf-reading.png"), fullPage: true });
  await assertNoHorizontalOverflow(page);
});

test("the reading screen counts pages as they are read, then moves on to checking", async ({ page }) => {
  const fixture: Extraction = JSON.parse(await readFile(path.join(root, "fixtures/math.json"), "utf8"));
  const picture = await readFile(path.join(root, "fixtures/pages/math-worksheet.png"));
  await page.route("**/api/images/preview", (route) =>
    route.fulfill({ status: 200, contentType: "image/png", headers: { "X-Sidekick-Pages": "3" }, body: picture }));
  // The server reads one page per poll, then holds the upload in checking so that screen can be looked at.
  let polls = 0;
  await page.route("**/api/learning/kid/uploads", (route) =>
    route.fulfill({ status: 200, json: { id: "pages", state: "processing", stage: "reading", pageCount: 3, pagesRead: 0 } }));
  await page.route("**/api/learning/kid/uploads/pages", (route) => {
    polls += 1;
    const read = Math.min(polls, 3);
    return route.fulfill({
      status: 200,
      json: read < 3
        ? { id: "pages", state: "processing", stage: "reading", pageCount: 3, pagesRead: read }
        : { id: "pages", state: "processing", stage: "analysis", pageCount: 3, pagesRead: 3, extraction: { ...fixture, source: "live" } },
    });
  });
  await page.getByLabel("Choose work image", { exact: true }).setInputFiles({
    name: "three-pages.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.7\n"),
  });
  await page.getByRole("button", { name: "Read my work", exact: true }).click();
  await expect(page.locator(".reading-page-count")).toHaveText("Page 2 of 3");
  await expect(page.getByRole("heading", { name: "Checking your answers…" })).toBeVisible();
  await expect(page.locator(".reading-page-count")).toHaveText("All 3 pages");
  const steps = page.getByRole("list", { name: "Steps" }).getByRole("listitem");
  await expect(steps.nth(1)).toHaveAttribute("aria-current", "step");
  await expect(steps.nth(0)).toHaveClass(/is-done/);
  await expect(steps.nth(2)).toHaveClass(/is-next/);
  await mkdir(screenshots, { recursive: true });
  await page.screenshot({ path: path.join(screenshots, "pdf-checking.png"), fullPage: true });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.screenshot({ path: path.join(screenshots, "pdf-checking-wide.png"), fullPage: true });
  await assertNoHorizontalOverflow(page);
});

test("a PDF the server cannot open is turned down before reading, with its reason", async ({ page }) => {
  await page.route("**/api/images/preview", (route) => route.fulfill({
    status: 413,
    json: { error: { code: "pdf_page_limit", message: "Choose a PDF with no more than 6 pages." } },
  }));
  await page.getByLabel("Choose work image", { exact: true }).setInputFiles({
    name: "long.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.7\n"),
  });
  await expect(page.getByRole("region", { name: "Upload work" }).getByRole("alert")).toContainText("Choose a PDF with no more than 6 pages.");
  await expect(page.getByRole("img", { name: "Preview of your selected work" })).toHaveCount(0);
});

test("retaking or changing a photo focuses the heading and preserves the preview when cancelled", async ({
  page,
}) => {
  await page.getByLabel("Choose work image", { exact: true }).setInputFiles(
    path.join(root, "fixtures/pages/math-worksheet.png"),
  );
  const heading = page.getByRole("heading", { name: "Upload any of your work", exact: true });
  const preview = page.getByRole("img", { name: "Preview of your selected work" });
  await expect(preview).toBeVisible();
  const selectedPhoto = await preview.getAttribute("src");
  for (const label of ["Retake photo", "Change image"]) {
    const choosing = page.waitForEvent("filechooser");
    await page.getByRole("button", { name: label, exact: true }).click();
    const chooser = await choosing;
    await expect(heading).toBeFocused();
    // An empty chooser selection leaves the original React preview intact.
    await chooser.setFiles([]);
    await expect(preview).toBeVisible();
    await expect(preview).toHaveAttribute("src", selectedPhoto!);
    await expect(page.getByRole("button", { name: "Read my work", exact: true })).toBeEnabled();
  }
});

test("starting over or removing the selected photo returns focus to the upload heading", async ({
  page,
}) => {
  const heading = page.getByRole("heading", { name: "Upload any of your work", exact: true });
  const input = page.getByLabel("Choose work image", { exact: true });
  const preview = page.getByRole("img", { name: "Preview of your selected work" });
  for (const label of ["Start over", "Remove photo"]) {
    await input.setInputFiles(path.join(root, "fixtures/pages/math-worksheet.png"));
    await expect(preview).toBeVisible();
    await expect(page.locator(".card-topline > span").nth(1)).toHaveText("Looking good?");
    await page.getByRole("button", { name: label, exact: true }).click();
    await expect(heading).toBeFocused();
    await expect(preview).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Snap the whole page.", exact: true })).toBeVisible();
  }
});

test("demo mode keeps test-page controls and files out of the public app", async ({
  page,
}) => {
  const health = await page.request.get("/api/health");
  expect(health.ok()).toBe(true);
  expect((await health.json()).mode).toBe("fixture");
  await expect(page.getByText("Sample mode", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Just taking a look? Try a sample.", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Fractions", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Reading", exact: true })).toHaveCount(0);
  await expect(page.getByText("Stored privately. A parent can delete uploads.", { exact: true })).toHaveCount(0);
  // The old public routes and the internal file locations must both be absent
  // from the frontend. Test pages enter the reader only through normal uploads.
  for (const name of ["math-worksheet.png", "ela-worksheet.png", "game-math-work.png", "game-ela-work.png"]) {
    const formerPublicRoute = ["", "samples", name].join("/");
    expect((await page.request.get(formerPublicRoute)).status()).toBe(404);
    expect((await page.request.get(`/fixtures/pages/${name}`)).status()).toBe(404);
  }
});

test("fractions results let the child browse mistakes, steps, blanks, uncertainty, and context", async ({
  page,
}) => {
  await mkdir(screenshots, { recursive: true });
  await assertNoHorizontalOverflow(page);
  await page.screenshot({
    path: `${screenshots}/mobile-upload.png`,
    fullPage: true,
  });
  await page.getByLabel("Choose work image", { exact: true }).setInputFiles(
    path.join(root, "fixtures/pages/math-worksheet.png"),
  );
  await expect(
    page.getByRole("img", { name: "Preview of your selected work" }),
  ).toBeVisible();
  await page.screenshot({
    path: `${screenshots}/mobile-preview.png`,
    fullPage: true,
  });
  // Returning from the native camera/file picker must preserve the chosen photo.
  const sessionCheck = page.waitForResponse((response) =>
    response.url().endsWith("/api/auth/session"),
  );
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await sessionCheck;
  await expect(
    page.getByRole("img", { name: "Preview of your selected work" }),
  ).toBeVisible();

  // Observe the real multipart request; delay only its departure to exercise reading UI.
  await page.route("**/api/extract", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    await route.continue();
  });
  const pendingRequest = page.waitForRequest((request) =>
    request.url().endsWith("/api/extract"),
  );
  await page
    .getByRole("button", { name: "Read my work", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Reading your work…" }),
  ).toBeVisible();
  const request = await pendingRequest;
  expect(request.method()).toBe("POST");
  expect(request.headers()["content-type"]).toContain(
    "multipart/form-data; boundary=",
  );
  await expect(
    page.getByRole("heading", { name: "Nice work, Alex." }),
  ).toBeVisible();
  await expect(page.locator("#results-title")).toBeFocused();
  await expect(page.getByText("4 problems", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Math · Grade 4", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText(
      "Solve each problem. Show your work. Use the table for 4(a).",
      { exact: true },
    ),
  ).toBeVisible();
  await expect(
    page.getByText(
      "Demo mode: these results were written ahead of time for this test page.",
      { exact: true },
    ),
  ).toBeVisible();

  const tiles = page.locator(".problem-tile");
  const detail = page.locator(".problem-detail");
  await expect(tiles).toHaveCount(4);
  await expect(detail).toHaveCount(1);
  await expect(detail).toHaveAttribute("aria-live", "polite");
  expect(
    await tiles.evaluateAll((elements) =>
      elements.map((element) => element.getAttribute("aria-label")),
    ),
  ).toEqual(["Problem 1, Not checked", "Problem 2, Blank", "Problem 3, Hard to read", "Problem 4(a), Not checked"]);
  await expect(tiles.first()).toHaveAttribute("aria-pressed", "true");
  await expect(detail.getByRole("heading", { name: "Problem 1", exact: true })).toBeVisible();
  await expect(
    detail
      .getByRole("list", { name: "Written steps in order" })
      .getByRole("listitem"),
  ).toHaveText(["1 + 1 = 2", "2 + 3 = 5", "1/2 + 1/3 = 2/5"]);
  await expect(detail.getByText("2/5", { exact: true })).toBeVisible();
  // Demo pages are never checked, so a written answer says so instead of looking right.
  await expect(detail.getByText("Not checked", { exact: true })).toBeVisible();
  await expect(page.getByText("Answered", { exact: true })).toHaveCount(0);
  await tiles.nth(1).click();
  await expect(tiles.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(tiles.first()).toHaveAttribute("aria-pressed", "false");
  await expect(
    detail.getByText("Blank", { exact: true }),
  ).toBeVisible();
  await expect(
    detail.getByText("Nothing written here yet.", { exact: true }),
  ).toBeVisible();
  await expect(detail.getByText("1/2 + 1/3 =", { exact: true })).toHaveCount(0);
  await tiles.nth(2).click();
  await expect(
    detail.getByText("Hard to read", { exact: true }),
  ).toBeVisible();
  await expect(detail.getByRole("listitem")).toContainText("3/");
  await expect(
    detail.getByText("We couldn’t read this part", { exact: true }),
  ).toBeVisible();
  await expect(
    detail.getByText("Hard to see", { exact: true }),
  ).toHaveCount(2);
  await expect(detail.getByText("Some of this was hard to read. What we could read is above.", { exact: true })).toBeVisible();
  await tiles.nth(3).click();
  // A table on the page is a table here too.
  await expect(detail.locator(".context-table th")).toHaveText(["Ingredient", "Amount"]);
  await expect(detail.locator(".context-table td")).toHaveText(["Flour", "3/4 cup", "Sugar", "1/4 cup"]);
  await expect(detail.locator("#context-recipe-table summary")).toContainText("Recipe table");
  await expect(
    detail.getByText("Selected choice", { exact: true }),
  ).toBeVisible();
  await expect(detail.getByRole("list", { name: "Answer choices" }).getByRole("listitem")).toHaveCount(3);
  await expect(page.getByRole("button", { name: "Download JSON", exact: true })).toHaveCount(0);
  await expect(page.locator(".problem-card")).toHaveCount(0);
  for (const [width, columns] of [[1280, 6], [600, 4], [390, 3]]) {
    await page.setViewportSize({ width, height: 844 });
    await expect.poll(() => tiles.first().evaluate((tile) =>
      getComputedStyle(tile.parentElement!).gridTemplateColumns.split(" ").length,
    )).toBe(columns);
    await assertNoHorizontalOverflow(page);
    if (width === 1280) {
      await page.screenshot({ path: `${screenshots}/desktop-math-results.png`, fullPage: true });
    }
  }
  await assertNoHorizontalOverflow(page);
  await page.screenshot({
    path: `${screenshots}/mobile-math-results.png`,
    fullPage: true,
  });

  await page.getByRole("button", { name: "Upload more work" }).click();
  await expect(
    page.getByRole("heading", { name: "Upload any of your work", exact: true }),
  ).toBeFocused();
  await expect(
    page.getByRole("img", { name: "Preview of your selected work" }),
  ).toHaveCount(0);
});

test("the results wait until every answer is checked, then show final verdicts, blanks, and hard-to-read writing", async ({ page }) => {
  const fixture: Extraction = JSON.parse(await readFile(path.join(root, "fixtures/math.json"), "utf8"));
  const result: Extraction = {
    ...fixture,
    source: "live",
    problems: [
      ...Array.from({ length: 4 }, (_, index) => ({
        ...fixture.problems[0],
        id: `checked-${index + 1}`,
        label: { text: String(index + 1), uncertain: false },
      })),
      { ...fixture.problems[1], id: "blank-5", label: { text: "5", uncertain: false } },
      { ...fixture.problems[2], id: "unclear-6", label: { text: "6", uncertain: false } },
    ],
  };
  let releaseVerdicts!: () => void;
  const verdictsReady = new Promise<void>((resolve) => { releaseVerdicts = resolve; });
  await page.route("**/api/extract", (route) => route.fulfill({
    status: 200,
    headers: { "X-Sidekick-Upload-Id": "tile-verdicts" },
    json: result,
  }));
  await page.route("**/api/learning/kid/uploads/tile-verdicts", async (route) => {
    await verdictsReady;
    await route.fulfill({
      status: 200,
      json: { id: "tile-verdicts", state: "completed", stage: "done", answers: ["correct", "incorrect", "ungraded", null, null, null] },
    });
  });
  await page.route("**/api/games/kid/suggestion?*", (route) => route.fulfill({
    status: 200,
    json: { enabled: false, state: "off", reason: null, game: null, targetSkill: null, canRequest: false, runId: null },
  }));
  await page.getByLabel("Choose work image", { exact: true }).setInputFiles(path.join(root, "fixtures/pages/math-worksheet.png"));
  await page.getByRole("button", { name: "Read my work", exact: true }).click();
  const tiles = page.locator(".problem-tile");
  try {
    // The page has been read, but its answers are still being checked: the child keeps seeing the waiting
    // screen, which says so, and no half-finished page.
    await expect(page.getByRole("heading", { name: "Checking your answers…", exact: true })).toBeVisible();
    await expect(tiles).toHaveCount(0);
  } finally {
    releaseVerdicts();
  }
  await expect(tiles).toHaveCount(6);
  await tiles.nth(1).click();
  const words = ["Correct", "Not correct", "Not checked", "Not checked", "Blank", "Hard to read"];
  for (let index = 0; index < words.length; index += 1) {
    await expect(tiles.nth(index)).toHaveAccessibleName(`Problem ${index + 1}, ${words[index]}`);
    await expect(tiles.nth(index).getByText(words[index], { exact: true })).toBeVisible();
  }
  await expect(tiles.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(tiles.nth(0).locator("svg")).toHaveCount(1);
  await expect(tiles.nth(1).locator("svg")).toHaveCount(1);
  await expect(page.getByLabel("Page answer summary", { exact: true })).toHaveText(
    "Correct 1 · Not correct 1 · Not checked 2 · Hard to read 1 · Blank 1",
  );
  await expect(page.locator(".problem-detail").getByText("Not correct", { exact: true })).toBeVisible();
  await expect(tiles.getByText("Checking…", { exact: true })).toHaveCount(0);
  await assertNoHorizontalOverflow(page);
});

test("a page that is deleted while its answers are checked is said to be gone, not shown as unchecked", async ({ page }) => {
  const fixture: Extraction = JSON.parse(await readFile(path.join(root, "fixtures/math.json"), "utf8"));
  const result: Extraction = { ...fixture, source: "live" };
  await page.route("**/api/extract", (route) => route.fulfill({
    status: 200, headers: { "X-Sidekick-Upload-Id": "deleted-meanwhile" }, json: result }));
  // Still being checked at first. After that the real server answers, and it has no such page.
  await page.route("**/api/learning/kid/uploads/deleted-meanwhile", (route) => route.fulfill({
    status: 200, json: { id: "deleted-meanwhile", state: "processing", stage: "analysis", working: true, answers: result.problems.map(() => null), extraction: result } }), { times: 1 });
  const gone = page.getByRole("region", { name: "Upload work" }).getByRole("alert");
  await readPage(page);
  await expect(page.getByRole("heading", { name: "Checking your answers…", exact: true })).toBeVisible();
  await expect(gone).toContainText("This page was removed.");
  await expect(gone).toContainText("A grown-up may have deleted it. You can upload another page here.");
  await expect(page.locator(".problem-tile")).toHaveCount(0);
  await expect(page.getByText("Not checked")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Choose an image", exact: true })).toBeVisible();
  await expect(page).toHaveURL(/\/kid\/homework$/);

  // The same for a page that was closed while it waited, and opened again.
  await page.route("**/api/learning/kid/uploads/deleted-later", (route) => route.fulfill({
    status: 200, json: { id: "deleted-later", state: "processing", stage: "analysis", working: true, answers: [], extraction: result } }), { times: 2 });
  await page.goto("/kid/homework?upload=deleted-later&wait=1");
  await expect(gone).toContainText("This page was removed.");
  await expect(page).toHaveURL(/\/kid\/homework$/);
});

test("when checking stops on our side the child is told, and Try again finishes the page", async ({ page }) => {
  const fixture: Extraction = JSON.parse(await readFile(path.join(root, "fixtures/math.json"), "utf8"));
  const result: Extraction = { ...fixture, source: "live" };
  const half = result.problems.map(() => "ungraded");
  let error: { code: string; message: string; canRetry: boolean } | null = { code: "provider_unavailable", message: "Something went wrong on our end.", canRetry: true };
  let retries = 0;
  await page.route("**/api/extract", (route) => route.fulfill({ status: 200, headers: { "X-Sidekick-Upload-Id": "stopped" }, json: result }));
  await page.route("**/api/learning/kid/uploads/stopped", (route) => route.fulfill({ status: 200, json: {
    id: "stopped", state: error ? "failed" : "completed", stage: "analysis", working: false, error, answers: error ? half : result.problems.map(() => "correct"), extraction: result } }));
  await page.route("**/api/learning/kid/uploads/stopped/retry", (route) => {
    retries += 1;
    if (retries === 1) return route.fulfill({ status: 503, json: {} });
    error = null;
    return route.fulfill({ status: 200, json: { id: "stopped", state: "pending", working: true } });
  });
  for (const key of ["lessons", "games"])
    await page.route(`**/api/${key}/kid/suggestion?*`, (route) => route.fulfill({ status: 200, json: { enabled: false, state: "none", canRequest: false } }));
  await readPage(page);
  const card = page.getByRole("status", { name: "Checking stopped" });
  await expect(card.getByRole("heading", { name: "We couldn’t check all of your answers." })).toBeVisible();
  await expect(card).toContainText("That’s on us, not you. Your page is safe.");
  await card.getByRole("button", { name: "Try again" }).click();
  await expect(card.getByRole("alert")).toContainText("That didn’t go through.");
  await card.getByRole("button", { name: "Try again" }).click();
  await expect(card).toHaveCount(0);
  await expect(page.locator(".problem-tile").first()).toHaveAccessibleName(/Correct$/);
  await expect(page.getByText("Not checked")).toHaveCount(0);

  // When today's reading is used up, trying again cannot help: no button, and when to come back.
  error = { code: "daily_usage_limit", message: "Your family has used all of today’s reading.", canRetry: true };
  await page.goto("/kid/homework?upload=stopped");
  await expect(card).toContainText("Come back tomorrow to finish it.");
  await expect(card.getByRole("button")).toHaveCount(0);
});

test("a page that was read while a parent changed the child's name is found again", async ({ page }) => {
  const fixture: Extraction = JSON.parse(await readFile(path.join(root, "fixtures/math.json"), "utf8"));
  const result: Extraction = { ...fixture, source: "live" };
  await page.route("**/api/extract", (route) => route.fulfill({ status: 409, json: { error: { code: "profile_changed", message: "Your profile changed." } } }));
  const record = { id: "found-again", state: "completed", stage: "completed", working: false, error: null, answers: result.problems.map(() => "correct"), extraction: result };
  await page.route("**/api/learning/kid/uploads/sent/*", (route) => route.fulfill({ status: 200, json: record }));
  await page.route("**/api/learning/kid/uploads/found-again", (route) => route.fulfill({ status: 200, json: record }));
  for (const key of ["lessons", "games"])
    await page.route(`**/api/${key}/kid/suggestion?*`, (route) => route.fulfill({ status: 200, json: { enabled: false, state: "none", canRequest: false } }));
  await readPage(page);
  await expect(page.locator(".problem-tile")).toHaveCount(result.problems.length);
});

type Card = "building" | "ready" | "none";
// A page that has been read and checked, whose lesson and game are being made. Each card says what it is told to.
async function pageBeingMade(page: Page) {
  const fixture: Extraction = JSON.parse(await readFile(path.join(root, "fixtures/math.json"), "utf8"));
  const cards: { lesson: Card; game: Card } = { lesson: "none", game: "none" };
  const asked = { lesson: 0, game: 0 };
  await page.route("**/api/extract", (route) => route.fulfill({
    status: 200, headers: { "X-Sidekick-Upload-Id": "being-made" }, json: { ...fixture, source: "live" } }));
  await page.route("**/api/learning/kid/uploads/being-made", (route) => route.fulfill({
    status: 200, json: { id: "being-made", state: "completed", stage: "done", answers: fixture.problems.map(() => "correct"), extraction: { ...fixture, source: "live" } } }));
  const lesson = { id: "lesson-1", title: "Number 2, one step further", skill: "Equivalent fractions", problem: "Number 2", minutes: 3 };
  const skill = { id: "4.NF.A.1-1", name: "Equivalent fractions", subject: "math" };
  const game = { id: "game-1", title: "Fraction Bridge", premise: "Build a bridge.", emoji: "🌉" };
  // Until each is asked for it does not exist yet, as on the server.
  await page.route("**/api/lessons/kid/suggestion?*", (route) => route.fulfill({ status: 200, json: {
    enabled: true, state: asked.lesson ? cards.lesson : "none", reason: null, lesson: asked.lesson && cards.lesson === "ready" ? lesson : null, canRequest: !asked.lesson } }));
  await page.route("**/api/games/kid/suggestion?*", (route) => route.fulfill({ status: 200, json: {
    enabled: true, state: asked.game ? cards.game : "none", reason: null, forHomework: true, approval: false, targetSkill: skill,
    game: asked.game && cards.game === "ready" ? game : null, canRequest: !asked.game, runId: null } }));
  for (const key of ["lesson", "game"] as const)
    await page.route(`**/api/${key}s/kid/request`, (route) => {
      asked[key] += 1;
      return route.fulfill({ status: 200, json: { queued: true, state: "building" } });
    });
  return { cards, asked, lesson, game };
}
async function readPage(page: Page) {
  await page.getByLabel("Choose work image", { exact: true }).setInputFiles(path.join(root, "fixtures/pages/math-worksheet.png"));
  await page.getByRole("button", { name: "Read my work", exact: true }).click();
}

test("the results wait for the lesson and the game, then open with both already there", async ({ page }) => {
  const { cards, asked, lesson, game } = await pageBeingMade(page);
  cards.lesson = cards.game = "building";
  await readPage(page);
  await expect(page.getByRole("heading", { name: "Making your lesson and game…", exact: true })).toBeVisible();
  const step = (name: string) => page.getByRole("list", { name: "Steps" }).getByRole("listitem").filter({ hasText: name });
  for (const [name, state] of [["Read", "is-done"], ["Check", "is-done"], ["Learn", "is-now"], ["Play", "is-now"]])
    await expect(step(name)).toHaveClass(new RegExp(state));
  await mkdir(screenshots, { recursive: true });
  await page.screenshot({ path: path.join(screenshots, "making-both.png"), fullPage: true });
  await assertNoHorizontalOverflow(page);

  // The game is ready first. The results still wait for the lesson.
  cards.game = "ready";
  await expect(page.getByRole("heading", { name: "Making your lesson…", exact: true })).toBeVisible();
  await expect(step("Play")).toHaveClass(/is-done/);
  await expect(page.getByRole("heading", { name: "Nice work, Alex.", exact: true })).toHaveCount(0);
  await page.screenshot({ path: path.join(screenshots, "making-lesson.png"), fullPage: true });

  // Refreshing the page goes back to waiting, not to a half-finished page.
  await page.reload();
  await expect(page.getByRole("heading", { name: "Making your lesson…", exact: true })).toBeVisible();
  await expect(page.locator(".problem-tile")).toHaveCount(0);
  await page.screenshot({ path: path.join(screenshots, "making-after-refresh.png"), fullPage: true });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.screenshot({ path: path.join(screenshots, "making-laptop.png"), fullPage: true });

  // From here on the cards are looked at only by the results page, and it opens with both in place.
  cards.lesson = "ready";
  await expect(page.getByRole("heading", { name: "Nice work, Alex.", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: lesson.title, exact: true })).toBeVisible({ timeout: 1 });
  await expect(page.getByRole("heading", { name: game.title, exact: true })).toBeVisible({ timeout: 1 });
  await expect(page).toHaveURL(/\/kid\/homework\?upload=being-made$/);
  expect(asked).toEqual({ lesson: 1, game: 1 });
});

test("a lesson that is not coming leaves the row, and the results open with the game alone", async ({ page }) => {
  const { cards, game } = await pageBeingMade(page);
  cards.lesson = cards.game = "building";
  await readPage(page);
  await expect(page.getByRole("heading", { name: "Making your lesson and game…", exact: true })).toBeVisible();
  cards.lesson = "none";
  await expect(page.getByRole("heading", { name: "Making your game…", exact: true })).toBeVisible();
  await expect(page.getByRole("list", { name: "Steps" }).getByRole("listitem")).toHaveText(["Read", "Check", /^Play\s*Making it$/]);
  await page.screenshot({ path: path.join(screenshots, "making-game-only.png"), fullPage: true });
  cards.game = "ready";
  await expect(page.getByRole("heading", { name: game.title, exact: true })).toBeVisible();
  await expect(page.locator(".lesson-suggestion")).toHaveCount(0);
});

test("when today's lessons are used up the child hears so, with something else to do", async ({ page }) => {
  const { cards, game } = await pageBeingMade(page);
  cards.game = "ready";
  let held = false;
  await page.route("**/api/lessons/kid/request", (route) => {
    held = true;
    return route.fulfill({ status: 200, json: { queued: false, state: "none", reason: "daily_limit" } });
  });
  await page.route("**/api/lessons/kid/suggestion?*", (route) => route.fulfill({ status: 200, json: {
    enabled: true, state: "none", reason: held ? "daily_limit" : null, lesson: null, canRequest: !held } }));
  await readPage(page);
  await expect(page.getByRole("heading", { name: game.title, exact: true })).toBeVisible();
  const card = page.getByRole("region", { name: "Your next lesson", exact: true });
  await expect(card.getByRole("heading", { name: "Your next lesson will be ready tomorrow.", exact: true })).toBeVisible({ timeout: 1 });
  await expect(card.getByRole("link", { name: "Pick puzzles", exact: true })).toHaveAttribute("href", "/kid/practice");
  await expect(page.getByText(/limit|daily_limit/i)).toHaveCount(0);
  await assertNoHorizontalOverflow(page);
  await page.screenshot({ path: path.join(screenshots, "lessons-used-up.png"), fullPage: true });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.screenshot({ path: path.join(screenshots, "lessons-used-up-laptop.png"), fullPage: true });
});

test("a lesson that never finishes does not keep the child waiting for good", async ({ page }) => {
  await page.clock.install();
  const { cards, game } = await pageBeingMade(page);
  cards.lesson = "building";
  cards.game = "ready";
  await readPage(page);
  await expect(page.getByRole("heading", { name: "Making your lesson…", exact: true })).toBeVisible();
  await page.clock.runFor(7 * 60_000);
  await expect(page.getByRole("heading", { name: "Making your lesson…", exact: true })).toBeVisible();
  await page.clock.runFor(75_000);
  await expect(page.getByRole("heading", { name: game.title, exact: true })).toBeVisible();
  await expect(page.getByRole("status", { name: "Looking for a short lesson", exact: true })).toBeVisible();
});

test("a lesson that cannot be asked about never holds the page back", async ({ page }) => {
  const { cards, game } = await pageBeingMade(page);
  cards.game = "ready";
  await page.route("**/api/lessons/kid/suggestion?*", (route) => route.fulfill({ status: 404, json: { error: { code: "not_found", message: "Not found." } } }));
  await readPage(page);
  await expect(page.getByRole("heading", { name: game.title, exact: true })).toBeVisible();
  await expect(page.locator(".lesson-suggestion")).toHaveCount(0);
});

test("cancelling while the lesson and game are made goes back to the upload screen", async ({ page }) => {
  const { cards } = await pageBeingMade(page);
  cards.lesson = cards.game = "building";
  await readPage(page);
  await expect(page.getByRole("heading", { name: "Making your lesson and game…", exact: true })).toBeVisible();
  await expect(page).toHaveURL(/wait=1$/);
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(page.getByRole("button", { name: "Read my work", exact: true })).toBeVisible();
  await expect(page).toHaveURL(/\/kid\/homework$/);
  cards.lesson = cards.game = "ready";
  await page.waitForTimeout(3500);
  await expect(page.getByRole("heading", { name: "Nice work, Alex.", exact: true })).toHaveCount(0);
});

test("a checked answer shows how far the work got and marks the child's own steps, in kind words only", async ({ page }) => {
  const fixture: Extraction = JSON.parse(await readFile(path.join(root, "fixtures/math.json"), "utf8"));
  const text = (value: string | null) => ({ text: value, uncertain: false });
  const written = (question: string, steps: string[], answer: string | null, id: string) => ({
    ...fixture.problems[0],
    id,
    label: text(id),
    question: text(question),
    student_work: { steps: steps.map(text), final_answer: text(answer), selected_choice: text(null), status: "answered" as const },
  });
  // A made-up page: two word problems worked in steps, one answer Sidekick could not be sure about, and two drawn ones.
  const result: Extraction = {
    ...fixture,
    source: "live",
    problems: [
      written(
        "Leo has 12 1/2 feet of ribbon. He uses 2 3/4 feet for a small bow and 4 3/8 feet for a large bow. How much ribbon is left for the wreath?",
        ["12 1/2 = 12 4/8", "12 4/8 - 4 3/8 = 8 1/8"],
        "8 1/8",
        "1",
      ),
      written(
        "Adesh has 5 7/8 gallons of paint. He uses 1 3/8 gallons on a bedroom and 1 1/2 gallons on a hallway. How many gallons are left?",
        ["1 3/8 + 1 4/8 = 2 7/8", "5 7/8 - 2 7/8 = 3"],
        "3",
        "2",
      ),
      written("Explain how the model shows the problem.", ["It jumps back two times"], "It jumps back two times", "3"),
      // Two answers drawn on the page: one the reader put into words, one only the check saw.
      written("Shade 3/4 of the bar.", ["[shaded 2 of the 4 parts of the bar]"], null, "4"),
      written("Circle the bigger group.", [], null, "5"),
    ],
  };
  await page.route("**/api/extract", (route) => route.fulfill({
    status: 200,
    headers: { "X-Sidekick-Upload-Id": "work-check" },
    json: result,
  }));
  await page.route("**/api/learning/kid/uploads/work-check", (route) => route.fulfill({
    status: 200,
    json: {
      id: "work-check",
      state: "completed",
      stage: "completed",
      answers: ["incorrect", "correct", "ungraded", "incorrect", "incorrect"],
      work: [{ reached: "some", steps: ["ok", "off"] }, { reached: "finished", steps: ["ok", "ok"] }, null, null, null],
    },
  }));
  await page.route("**/api/games/kid/suggestion?*", (route) => route.fulfill({
    status: 200,
    json: { enabled: false, state: "off", reason: null, game: null, targetSkill: null, canRequest: false, runId: null },
  }));
  await page.getByLabel("Choose work image", { exact: true }).setInputFiles(path.join(root, "fixtures/pages/math-worksheet.png"));
  await page.getByRole("button", { name: "Read my work", exact: true }).click();
  const tiles = page.locator(".problem-tile");
  await expect(tiles).toHaveCount(5);
  const detail = page.locator(".problem-detail");
  // The first answer is not right: the step that works is ticked, the step to look at again is pointed out,
  // and the bar says the work got partway.
  await expect(detail.getByText("Not correct", { exact: true })).toBeVisible();
  const steps = detail.locator(".work-steps li");
  await expect(steps.nth(0).getByRole("img", { name: "This step works", exact: true })).toBeVisible();
  await expect(steps.nth(1).getByText("Look again here", { exact: true })).toBeVisible();
  await expect(steps.nth(1).getByRole("img", { name: "This step works", exact: true })).toHaveCount(0);
  await expect(detail.getByText("How far you got", { exact: true })).toBeVisible();
  await expect(detail.getByText("Partway there", { exact: true })).toBeVisible();
  await expect(detail.locator(".work-progress-blocks span.on")).toHaveCount(2);
  await mkdir(screenshots, { recursive: true });
  await page.screenshot({ path: path.join(screenshots, "work-check-kid.png"), fullPage: true });
  // A right answer: every step ticked and the bar full.
  await tiles.nth(1).click();
  await expect(detail.getByText("Correct", { exact: true })).toBeVisible();
  await expect(detail.getByRole("img", { name: "This step works", exact: true })).toHaveCount(2);
  await expect(detail.getByText("All the way there", { exact: true })).toBeVisible();
  await expect(detail.locator(".work-progress-blocks span.on")).toHaveCount(4);
  // No verdict, so no marks and no bar either.
  await tiles.nth(2).click();
  await expect(detail.getByText("Not checked", { exact: true })).toBeVisible();
  await expect(detail.locator(".step-mark")).toHaveCount(0);
  await expect(detail.locator(".work-progress")).toHaveCount(0);
  // A verdict never stands beside words saying the answer could not be read.
  for (const [tile, line] of [[3, "Your answer is in your steps above."], [4, "We checked this one on your page."]] as const) {
    await tiles.nth(tile).click();
    await expect(detail.getByText("Not correct", { exact: true })).toBeVisible();
    await expect(detail.getByText(line, { exact: true })).toBeVisible();
    await expect(detail.getByText(/couldn’t read/)).toHaveCount(0);
  }
  // Nothing a child reads here uses the words Sidekick never says to a child.
  const words = (await page.locator("main").innerText()).toLowerCase();
  for (const banned of ["wrong", "incorrect", "fail", "behind", "gap", "grade level", "stupid", "dumb", "bad job", "easy"])
    expect(words, banned).not.toContain(banned);
  // The footnotes under the results are gone.
  await expect(page.getByText("Sidekick works each problem out", { exact: false })).toHaveCount(0);
  await expect(page.getByText("saved privately for your family", { exact: false })).toHaveCount(0);
  await assertNoHorizontalOverflow(page);
});

test("tiles follow the page's own numbering: parts are lettered and pages scanned out of order are put back in order", async ({ page }) => {
  const fixture: Extraction = JSON.parse(await readFile(path.join(root, "fixtures/math.json"), "utf8"));
  const field = (text: string | null) => ({ text, uncertain: false });
  // A test scanned with its pages out of order: problem 2 has three sums with no printed letter, problem 14 has two
  // rows (one read with a space), one answer line came out with no number of its own after problem 15, and the
  // answer line for problem 10 ("Leo uses ___ feet") sits on a different page from problem 10 itself.
  const printed = ["1", "2", "2", "2", "14a", "14 (b)", "15", null, "10", "11", "8", "9", "10", "3"];
  const result: Extraction = {
    ...fixture,
    source: "live",
    worksheet: { ...fixture.worksheet, shared_context: [] },
    problems: printed.map((label, index) => ({ ...fixture.problems[0], id: `p-${index}`, context_refs: [], label: field(label) })),
  };
  await page.route("**/api/extract", (route) => route.fulfill({ status: 200, json: result }));
  await page.getByLabel("Choose work image", { exact: true }).setInputFiles(path.join(root, "fixtures/pages/math-worksheet.png"));
  await page.getByRole("button", { name: "Read my work", exact: true }).click();
  const tiles = page.locator(".problem-tile");
  await expect(tiles.locator(".problem-tile-number")).toHaveText(["1", "2a", "2b", "2c", "3", "8", "9", "10a", "10b", "11", "14a", "14(b)", "15a", "15b"]);
  // The first problem by number opens first, whatever page it was on.
  await expect(page.locator(".problem-detail h3")).toHaveText("Problem 1");
  await tiles.nth(4).click();
  await expect(page.locator(".problem-detail h3")).toHaveText("Problem 3");
  await expect(tiles.nth(4)).toHaveAttribute("aria-pressed", "true");
  await assertNoHorizontalOverflow(page);
});

test("on a phone, tapping a number on a long page brings that problem onto the screen, and a short page stays put", async ({ page }) => {
  const fixture: Extraction = JSON.parse(await readFile(path.join(root, "fixtures/math.json"), "utf8"));
  const withProblems = (count: number): Extraction => ({
    ...fixture,
    source: "live",
    worksheet: { ...fixture.worksheet, shared_context: [] },
    problems: Array.from({ length: count }, (_, index) => ({
      ...fixture.problems[0], id: `p-${index}`, context_refs: [], label: { text: String(index + 1), uncertain: false } })),
  });
  let count = 30;
  await page.route("**/api/extract", (route) => route.fulfill({ status: 200, json: withProblems(count) }));
  const detail = page.locator(".problem-detail");
  const tile = (number: number) => page.getByRole("button", { name: new RegExp(`^Problem ${number},`) });
  // Where a tap leaves the page: the tile is well on the screen first, as it is when a finger can reach it.
  const tap = async (number: number) => {
    await tile(number).evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
    const before = await page.evaluate(() => window.scrollY);
    await tile(number).tap();
    await expect(detail.locator("h3")).toHaveText(`Problem ${number}`);
    return before;
  };
  await readPage(page);
  await expect(page.locator(".problem-tile")).toHaveCount(30);
  for (const number of [2, 1, 30]) {
    await tap(number);
    await expect(detail.locator("h3")).toBeInViewport({ ratio: 1 });
    await expect(detail.locator(".problem-question")).toBeInViewport({ ratio: 1 });
  }
  // With few problems the opened one is already there, so the page does not move under the finger.
  await page.getByRole("button", { name: "Upload more work", exact: true }).click();
  count = 6;
  await readPage(page);
  await expect(page.locator(".problem-tile")).toHaveCount(6);
  const before = await tap(5);
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

test("a worksheet that numbers its sections over again is counted 1, 2, 3 in page order", async ({ page }) => {
  const fixture: Extraction = JSON.parse(await readFile(path.join(root, "fixtures/math.json"), "utf8"));
  const field = (text: string | null) => ({ text, uncertain: false });
  // Part A is 1 to 4 and Part B is 1 to 4 again: the printed numbers cannot tell the tiles apart.
  const printed = ["1", "2", "3", "4", "1", "2", "3", "4"];
  const result: Extraction = {
    ...fixture,
    source: "live",
    worksheet: { ...fixture.worksheet, shared_context: [] },
    problems: printed.map((label, index) => ({ ...fixture.problems[0], id: `s-${index}`, context_refs: [], label: field(label) })),
  };
  await page.route("**/api/extract", (route) => route.fulfill({ status: 200, json: result }));
  await page.getByLabel("Choose work image", { exact: true }).setInputFiles(path.join(root, "fixtures/pages/math-worksheet.png"));
  await page.getByRole("button", { name: "Read my work", exact: true }).click();
  await expect(page.locator(".problem-tile .problem-tile-number")).toHaveText(["1", "2", "3", "4", "5", "6", "7", "8"]);
});

test("a messy test page is shown with plain numbers and without the extra words above the problems", async ({ page }) => {
  const fixture: Extraction = JSON.parse(await readFile(path.join(root, "fixtures/math.json"), "utf8"));
  const field = (text: string) => ({ text, uncertain: false });
  // What a real multi-section test came back as: a score read as the grade, learning targets and one problem's
  // own instruction in the directions, a sentence as a label, and numbers that start over.
  const labels = ["1.", "2.", "3", "14.", "Leo uses 1 1/8 feet of ribbon to make the wreath.", "3.", "4."];
  const result: Extraction = {
    ...fixture,
    worksheet: {
      ...fixture.worksheet,
      title: field("FCS Grade 5 Unit 2 Summative Assessment\nAddition and Subtraction with Fractions"),
      printed_grade: field("67%"),
      shared_context: [],
      directions: [
        field("1. Evaluate. Express the sum as a fraction. Show your thinking below."),
        field("I can solve word problems involving addition and subtraction of fractions and mixed numbers with unlike units. (5.NR.3.3)"),
        field("I can add and subtract fractions and mixed numbers with unlike units. (5.NR.3.3)"),
      ],
    },
    problems: labels.map((label, index) => ({ ...fixture.problems[0], id: `messy-${index}`, context_refs: [], label: field(label) })),
  };
  await page.route("**/api/extract", (route) => route.fulfill({ status: 200, json: result }));
  await page.getByLabel("Choose work image", { exact: true }).setInputFiles(path.join(root, "fixtures/pages/math-worksheet.png"));
  await page.getByRole("button", { name: "Read my work", exact: true }).click();
  const tiles = page.locator(".problem-tile");
  await expect(tiles).toHaveCount(7);
  // The printed numbers, in order: the sentence read as a label joins problem 14, and the 3 that comes back gets a
  // letter. Every tile short, no two the same.
  await expect(tiles.locator(".problem-tile-number")).toHaveText(["1", "2", "3a", "3b", "4", "14a", "14b"]);
  await tiles.nth(4).click();
  await expect(page.locator(".problem-detail h3")).toHaveText("Problem 4");
  const heading = page.locator(".kid-results-page-heading");
  await expect(heading.getByRole("heading")).toHaveText("FCS Grade 5 Unit 2 Summative Assessment Addition and Subtraction with Fractions");
  await expect(heading.getByRole("heading")).toHaveClass(/kid-results-title-long/);
  await expect(heading).not.toContainText("67%");
  await expect(heading).not.toContainText("I can");
  await expect(heading).not.toContainText("5.NR.3.3");
  await expect(heading.locator(".kid-results-directions")).toHaveCount(0);
  // Every tile is the same height: one long label used to stretch a whole row.
  const heights = await tiles.evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().height)));
  expect(new Set(heights).size).toBe(1);
  await page.screenshot({ path: `${screenshots}/messy-page-trimmed.png`, fullPage: true });
  await assertNoHorizontalOverflow(page);
});

for (const state of ["building", "in_review", "no_game"] as const) {
  test(`the results hero follows the ${state} game card while the page stays browsable`, async ({ page }) => {
    await page.route("**/api/games/kid/suggestion?*", (route) => route.fulfill({
      status: 200,
      json: {
        enabled: true,
        state: state === "no_game" ? "none" : state,
        reason: null,
        puzzles: state === "no_game" ? { topicId: "4.NF.A.1", topic: "Equal fractions" } : null,
        forHomework: true,
        approval: false,
        targetSkill: { id: "4.NF.A.1-1", name: "Equivalent fractions", subject: "math" },
        game: null,
        canRequest: false,
        runId: null,
      },
    }));
    await page.getByLabel("Choose work image", { exact: true }).setInputFiles(path.join(root, "fixtures/pages/math-worksheet.png"));
    await page.getByRole("button", { name: "Read my work", exact: true }).click();
    const card = page.getByRole("region", { name: state === "no_game" ? "Puzzles for this skill" : "A game is on the way", exact: true });
    await expect(card).toBeVisible();
    // With no game, there are puzzles to do instead, and nothing about a build that failed.
    if (state === "no_game") {
      await expect(card.getByRole("heading", { name: "Equal fractions", exact: true })).toBeVisible();
      await expect(card.getByRole("button", { name: "Start", exact: true })).toBeEnabled();
      await expect(page.getByText(/good enough|failed/i)).toHaveCount(0);
    }
    await page.getByRole("button", { name: "Problem 2, Blank", exact: true }).click();
    await expect(page.locator(".problem-detail").getByRole("heading", { name: "Problem 2", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Upload more work", exact: true })).toBeVisible();
    await assertNoHorizontalOverflow(page);
  });
}

test("camera input reads ELA with passage, partial question, and selected answer", async ({
  page,
}) => {
  const camera = page.getByLabel("Take work photo", { exact: true });
  await expect(camera).toHaveAttribute("capture", "environment");
  await camera.setInputFiles(
    path.join(root, "fixtures/pages/ela-worksheet.png"),
  );
  await expect(
    page.getByRole("img", { name: "Preview of your selected work" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Read my work", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Nice work, Alex." }),
  ).toBeVisible();
  await expect(page.getByText("Reading and writing · Grade 3", { exact: true })).toBeVisible();
  await expect(
    page.getByText("It was the first warm morning of spring.", {
      exact: false,
    }),
  ).toBeVisible();
  const tiles = page.locator(".problem-tile");
  const detail = page.locator(".problem-detail");
  await expect(
    detail.getByText("The story happens in winter.", { exact: true }),
  ).toBeVisible();
  await tiles.nth(1).click();
  await expect(
    detail.getByText("Blank", { exact: true }),
  ).toBeVisible();
  await tiles.nth(2).click();
  await expect(
    detail.getByText("Hard to read", { exact: true }),
  ).toBeVisible();
  await expect(
    detail.getByText("Why does … at the end?", { exact: false }),
  ).toBeVisible();
  await expect(detail.getByRole("listitem")).toContainText("because she");
  await expect(
    detail.getByText("Hard to see", { exact: true }),
  ).toHaveCount(3);
  await tiles.nth(3).click();
  await expect(
    detail
      .getByRole("list", { name: "Answer choices" })
      .getByRole("listitem"),
  ).toHaveCount(3);
  await expect(
    detail.locator("#context-seed-passage summary"),
  ).toContainText("A seed for tomorrow");
  await expect(detail.getByText("B", { exact: true }).last()).toBeVisible();
  await expect(page.getByRole("button", { name: "Download JSON", exact: true })).toHaveCount(0);
  await assertNoHorizontalOverflow(page);
  await mkdir(screenshots, { recursive: true });
  await page.screenshot({
    path: `${screenshots}/mobile-ela-results.png`,
    fullPage: true,
  });
});

test("native image chooser preserves the selected photo after a focus session check", async ({
  page,
}) => {
  // The wildcard lets macOS Photos supply its image format, including HEIC.
  // Native macOS Photos dialog behavior is outside this browser test.
  await expect(page.getByLabel("Choose work image", { exact: true })).toHaveAttribute(
    "accept",
    "image/*,application/pdf,.pdf",
  );
  await expect(page.getByLabel("Take work photo", { exact: true })).toHaveAttribute(
    "accept",
    "image/*",
  );
  const choosing = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Choose an image", exact: true }).click();
  const chooser = await choosing;
  await chooser.setFiles(path.join(root, "fixtures/pages/math-worksheet.png"));

  const preview = page.getByRole("img", { name: "Preview of your selected work" });
  await expect(preview).toBeVisible();
  const selectedPhoto = await preview.getAttribute("src");
  expect(selectedPhoto).toMatch(/^blob:/);

  const checkedSession = page.waitForResponse((response) =>
    response.url().endsWith("/api/auth/session"),
  );
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  expect((await checkedSession).ok()).toBe(true);
  await expect(preview).toBeVisible();
  await expect(preview).toHaveAttribute("src", selectedPhoto!);
  await expect(page.getByText("math-worksheet.png", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Read my work", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Nice work, Alex." }),
  ).toBeVisible();
  await expect(page.getByText("Math · Grade 4", { exact: true })).toBeVisible();
});

for (const mimeType of ["image/heic", "application/octet-stream"]) {
  test(`Photos HEIC previews through the backend and sends original bytes (${mimeType})`, async ({
    page,
  }) => {
    const original = await heicPhoto();
    const fixture = JSON.parse(await readFile(path.join(root, "fixtures/math.json"), "utf8"));
    // Fixture mode intentionally recognizes exact test-page bytes only. Keep the
    // real HEIC preview request and stub only the later model extraction.
    await page.route("**/api/extract", (route) => route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ...fixture, source: "fixture" }),
    }));
    const previewResponse = page.waitForResponse((response) =>
      response.url().endsWith("/api/images/preview"),
    );
    await page.getByLabel("Choose work image", { exact: true }).setInputFiles({
      name: "worksheet.HEIC",
      mimeType,
      buffer: original,
    });
    const decoded = await previewResponse;
    expect(decoded.status()).toBe(200);
    expect(decoded.headers()["content-type"]).toContain("image/png");
    expect(decoded.headers()["cache-control"]).toContain("no-store");
    const preview = page.getByRole("img", { name: "Preview of your selected work" });
    await expect(preview).toBeVisible();
    await expect.poll(() => preview.evaluate(
      (image) => (image as HTMLImageElement).naturalWidth,
    )).toBeGreaterThan(0);
    const read = page.getByRole("button", { name: "Read my work", exact: true });
    await expect(read).toBeEnabled();
    const sent = page.waitForRequest((request) => request.url().endsWith("/api/extract"));
    await read.click();
    const request = await sent;
    const multipart = request.postDataBuffer();
    expect(multipart).not.toBeNull();
    expect(multipart!.includes(original)).toBe(true);
    expect(multipart!.toString("latin1")).toContain('filename="worksheet.HEIC"');
    expect(multipart!.toString("latin1")).toContain("Content-Type: image/heic");
    await expect(page.getByRole("heading", { name: "Nice work, Alex." })).toBeVisible();
  });
}

test("an unreadable HEIC photo shows an error and allows choosing a different image", async ({
  page,
}) => {
  const decoded = page.waitForResponse((response) => response.url().endsWith("/api/images/preview"));
  const input = page.getByLabel("Choose work image", { exact: true });
  await input.setInputFiles({
    name: "damaged.heic",
    mimeType: "image/heic",
    buffer: Buffer.from("invalid HEIC image"),
  });
  const response = await decoded;
  expect(response.status()).toBe(400);
  expect((await response.json()).error.code).toBe("invalid_image");
  await expect(page.getByRole("region", { name: "Upload work" }).getByRole("alert"))
    .toContainText(/couldn’t|couldn't|didn’t|Choose|could not/);
  await expect(page.getByText("Preparing your photo…", { exact: true })).toHaveCount(0);
  await input.setInputFiles(path.join(root, "fixtures/pages/math-worksheet.png"));
  await expect(page.getByRole("img", { name: "Preview of your selected work" })).toBeVisible();
  await page.getByRole("button", { name: "Read my work", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Nice work, Alex." })).toBeVisible();
});

test("a delayed HEIC preview cannot replace a newer image selection", async ({
  page,
}) => {
  let release!: () => void;
  let markReady!: () => void;
  let markFinished!: () => void;
  const ready = new Promise<void>((resolve) => { markReady = resolve; });
  const finished = new Promise<void>((resolve) => { markFinished = resolve; });
  await page.route("**/api/images/preview", async (route) => {
    const response = await route.fetch();
    expect(response.status()).toBe(200);
    const released = new Promise<void>((resolve) => { release = resolve; });
    markReady();
    await released;
    // Replacement aborts the old request, whose delayed body must stay ignored.
    await route.fulfill({ response }).catch(() => {});
    markFinished();
  });
  await page.getByLabel("Choose work image", { exact: true }).setInputFiles({
    name: "older.heic",
    mimeType: "image/heic",
    buffer: await heicPhoto(),
  });
  await ready;
  await expect(page.getByText("Preparing your photo…", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Read my work", exact: true })).toBeDisabled();
  const choosing = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Change image", exact: true }).click();
  await (await choosing).setFiles(path.join(root, "fixtures/pages/math-worksheet.png"));
  const preview = page.getByRole("img", { name: "Preview of your selected work" });
  await expect(preview).toBeVisible();
  const newerPreview = await preview.getAttribute("src");
  release();
  await finished;
  await expect(preview).toHaveAttribute("src", newerPreview!);
  await expect(page.getByText("math-worksheet.png", { exact: false })).toBeVisible();
  await expect(page.getByText("older.heic", { exact: false })).toHaveCount(0);
  await page.getByRole("button", { name: "Read my work", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Nice work, Alex." })).toBeVisible();
});

test("CSRF rejection keeps the photo and retries with a fresh token against the backend", async ({
  page,
}) => {
  let attempts = 0;
  await page.route("**/api/extract", async (route) => {
    attempts += 1;
    if (attempts === 1) {
      await route.fulfill({
        status: 403,
        contentType: "application/json",
        body: JSON.stringify({
          error: {
            code: "csrf_failed",
            message: "Something got out of step. Refresh the page and try again.",
          },
        }),
      });
      return;
    }
    await route.continue();
  });
  await page.getByLabel("Choose work image", { exact: true }).setInputFiles(
    path.join(root, "fixtures/pages/math-worksheet.png"),
  );
  await page.getByRole("button", { name: "Read my work", exact: true }).click();

  await expect(
    page.getByRole("region", { name: "Upload work" }).getByRole("alert"),
  ).toContainText("That didn’t go through. Tap Read my work again.");
  await expect(
    page.getByRole("img", { name: "Preview of your selected work" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Reading your work…" }),
  ).toHaveCount(0);
  const retry = page.getByRole("button", { name: "Read my work", exact: true });
  await expect(retry).toBeEnabled();

  const freshToken = page.waitForRequest((request) =>
    request.url().endsWith("/api/auth/csrf"),
  );
  const extracted = page.waitForResponse((response) =>
    response.url().endsWith("/api/extract") && response.status() === 200,
  );
  await retry.click();
  await freshToken;
  expect((await (await extracted).json()).source).toBe("fixture");
  await expect(
    page.getByRole("heading", { name: "Nice work, Alex." }),
  ).toBeVisible();
  expect(attempts).toBe(2);
});

test("invalid, oversized, and empty files are rejected before upload", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith("/api/extract")) requests.push(request.method());
  });
  const input = page.getByLabel("Choose work image", { exact: true });
  const alert = page
    .getByRole("region", { name: "Upload work" })
    .getByRole("alert");
  await input.setInputFiles({
    name: "worksheet.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("not an image"),
  });
  await expect(alert).toContainText("Choose a JPG, PNG, WebP, HEIC, or HEIF image, or a PDF.");
  await expect(
    page.getByRole("button", { name: "Read my work", exact: true }),
  ).toHaveCount(0);
  await input.setInputFiles({
    name: "large.png",
    mimeType: "image/png",
    buffer: Buffer.alloc(10 * 1024 * 1024 + 1),
  });
  await expect(alert).toContainText("That file is too large.");
  await input.setInputFiles({
    name: "empty.png",
    mimeType: "image/png",
    buffer: Buffer.alloc(0),
  });
  await expect(alert).toContainText("That file is empty.");
  expect(requests).toEqual([]);
});

test("provider failure keeps the photo and retry reaches the real backend", async ({
  page,
}) => {
  let attempts = 0;
  await page.route("**/api/extract", async (route) => {
    attempts += 1;
    if (attempts === 1) {
      await route.fulfill({
        status: 502,
        contentType: "application/json",
        body: JSON.stringify({
          error: {
            code: "provider_unavailable",
            message:
              "The work reader is unavailable. Please retry in a moment.",
          },
        }),
      });
    } else {
      const response = await route.fetch();
      expect(response.ok(), `Retried extraction returned HTTP ${response.status()}`).toBeTruthy();
      const data = await response.json();
      // A title can be unreadable while its passage and linked problems remain useful.
      data.worksheet.shared_context[0].title = { text: null, uncertain: true };
      await route.fulfill({ response, json: data });
    }
  });
  await page.getByLabel("Choose work image", { exact: true }).setInputFiles({
    name: "ela-worksheet.png",
    mimeType: "image/png",
    buffer: await readFile(path.join(root, "fixtures/pages/ela-worksheet.png")),
  });
  await page
    .getByRole("button", { name: "Read my work", exact: true })
    .click();
  await expect(
    page.getByRole("region", { name: "Upload work" }).getByRole("alert"),
  ).toContainText(
    "The work reader is unavailable. Please retry in a moment.",
  );
  await expect(
    page.getByRole("img", { name: "Preview of your selected work" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Retake photo" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Read my work", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Nice work, Alex." }),
  ).toBeVisible();
  expect(attempts).toBe(2);
  await expect(
    page
      .getByRole("article")
      .nth(0)
      .getByText("The story happens in winter.", { exact: true }),
  ).toBeVisible();
  const contextSummary = page.locator("#context-seed-passage summary");
  await expect(
    contextSummary.getByText("Passage", { exact: true }),
  ).toBeVisible();
  await expect(
    contextSummary.getByText("Hard to see", { exact: true }),
  ).toBeVisible();
});

test("a slow reader response survives the external API proxy beyond thirty seconds", async ({ page }) => {
  test.setTimeout(65_000);
  await page.route("**/api/extract", async (route) => {
    await route.continue({
      headers: {
        ...route.request().headers(),
        "x-sidekick-test-slow-reader": "31-seconds",
      },
    });
  });
  await page.getByLabel("Choose work image", { exact: true }).setInputFiles(
    path.join(root, "fixtures/pages/math-worksheet.png"),
  );
  const extracted = page.waitForResponse(
    (response) => response.url().endsWith("/api/extract") && response.request().method() === "POST",
    { timeout: 45_000 },
  );
  const started = Date.now();
  await page.getByRole("button", { name: "Read my work", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Reading your work…", exact: true })).toBeVisible();
  const response = await extracted;
  expect(Date.now() - started).toBeGreaterThanOrEqual(31_000);
  expect(response.status()).toBe(200);
  expect((await response.json()).source).toBe("fixture");
  await expect(page.getByRole("heading", { name: "Nice work, Alex.", exact: true })).toBeVisible();
  await expect(page.locator(".problem-tile")).toHaveCount(4);
  await expect(page.locator(".problem-detail")).toHaveCount(1);
});

for (const status of [500, 502]) {
  test(`non-JSON server failure (${status}) keeps the photo and retries without blaming photo quality`, async ({ page }) => {
    let attempts = 0;
    await page.route("**/api/extract", async (route) => {
      attempts += 1;
      if (attempts === 1) {
        await route.fulfill({
          status,
          contentType: "text/html",
          body: "<h1>Upstream unavailable</h1>",
        });
      } else {
        await route.continue();
      }
    });
    await page.getByLabel("Choose work image", { exact: true }).setInputFiles(
      path.join(root, "fixtures/pages/math-worksheet.png"),
    );
    const preview = page.getByRole("img", { name: "Preview of your selected work" });
    const selectedSource = await preview.getAttribute("src");
    await page.getByRole("button", { name: "Read my work", exact: true }).click();
    const alert = page.getByRole("region", { name: "Upload work" }).getByRole("alert");
    await expect(alert).toContainText("Sidekick’s reader couldn’t finish this upload. Please try again.");
    await expect(alert).not.toContainText(/clearer|retake|focus/i);
    await expect(preview).toBeVisible();
    await expect(preview).toHaveAttribute("src", selectedSource!);
    const retry = page.getByRole("button", { name: "Read my work", exact: true });
    await expect(retry).toBeEnabled();
    const extracted = page.waitForResponse((response) => response.url().endsWith("/api/extract") && response.status() === 200);
    await retry.click();
    expect((await (await extracted).json()).source).toBe("fixture");
    await expect(page.getByRole("heading", { name: "Nice work, Alex.", exact: true })).toBeVisible();
    expect(attempts).toBe(2);
  });
}

test("cancelled extraction cannot replace a later upload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await assertNoHorizontalOverflow(page);
  await mkdir(screenshots, { recursive: true });
  await page.screenshot({
    path: `${screenshots}/desktop-upload.png`,
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });

  let releaseOldResponse!: () => void;
  let oldResponseReady!: () => void;
  let oldResponseFinished!: () => void;
  const pendingOldResponse = new Promise<void>((resolve) => {
    oldResponseReady = resolve;
  });
  const pendingOldFinished = new Promise<void>((resolve) => {
    oldResponseFinished = resolve;
  });
  let requests = 0;
  await page.route("**/api/extract", async (route) => {
    requests += 1;
    if (requests !== 1) return route.continue();
    const response = await route.fetch();
    const released = new Promise<void>((resolve) => {
      releaseOldResponse = resolve;
    });
    oldResponseReady();
    await released;
    // The browser has aborted this request; releasing it must not restore old results.
    await route.fulfill({ response }).catch(() => {});
    oldResponseFinished();
  });

  await page.getByLabel("Choose work image", { exact: true }).setInputFiles(
    path.join(root, "fixtures/pages/math-worksheet.png"),
  );
  await page
    .getByRole("button", { name: "Read my work", exact: true })
    .click();
  await pendingOldResponse;
  await expect(
    page.getByRole("heading", { name: "Reading your work…" }),
  ).toBeVisible();
  await page.screenshot({
    path: `${screenshots}/mobile-reading.png`,
    fullPage: true,
  });
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(
    page.getByRole("img", { name: "Preview of your selected work" }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Upload work" }).getByRole("alert"),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Start over", exact: true }).click();
  await page.getByLabel("Choose work image", { exact: true }).setInputFiles(
    path.join(root, "fixtures/pages/ela-worksheet.png"),
  );
  await page
    .getByRole("button", { name: "Read my work", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Nice work, Alex." }),
  ).toBeVisible();
  await expect(page.getByText("Reading and writing · Grade 3", { exact: true })).toBeVisible();
  releaseOldResponse();
  await pendingOldFinished;
  await expect(page.getByText("Reading and writing · Grade 3", { exact: true })).toBeVisible();
  await expect(page.getByText("Math · Grade 4", { exact: true })).toHaveCount(
    0,
  );
  expect(requests).toBe(2);
});
