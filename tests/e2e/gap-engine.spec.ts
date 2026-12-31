import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { createFamily, mutate, PIN } from "./helpers";

const execute = promisify(execFile);

async function homeworkFixture(kidId: string) {
  const database = process.env.SIDEKICK_E2E_DATABASE_URL;
  expect(
    database,
    "Playwright must provide its isolated database URL",
  ).toBeTruthy();
  const { stdout } = await execute("backend/.venv/bin/python", [
    "tests/e2e/gap_fixture.py",
    database!,
    kidId,
  ]);
  return JSON.parse(stdout) as {
    subskillId: string;
    name: string;
    assignmentCount: number;
    chainCount: number;
  };
}

async function enterParent(page: Page) {
  await page.goto("/profiles");
  await page.getByRole("button", { name: /Parent.*PIN protected/ }).click();
  await page.getByLabel("Parent PIN", { exact: true }).fill(PIN);
  await page
    .getByRole("button", { name: "Enter parent mode", exact: true })
    .click();
  await expect(page).toHaveURL(/\/parent\/dashboard$/);
}

test("two incorrect student work responses suggest support without assigning a diagnostic or practice", async ({
  page,
  context,
}) => {
  const family = await createFamily(context);
  const fixture = await homeworkFixture(family.kid.id);
  expect(fixture.assignmentCount).toBe(0);
  expect(fixture.chainCount).toBe(0);
  await mutate(context.request, "/api/session/picker");
  await enterParent(page);
  await page
    .getByRole("searchbox", { name: "Find a skill" })
    .fill(fixture.name);
  const card = page
    .locator(".skill-card")
    .filter({
      has: page.getByRole("heading", { name: fixture.name, exact: true }),
    })
    .first();
  await expect(card.getByText("Needs support", { exact: true })).toBeVisible();
  await expect(card.getByText("Try at home", { exact: true })).toBeVisible();
  await card.getByText("What this is based on (2)", { exact: true }).click();
  await expect(card.locator(".gap-details p")).toHaveCount(2);
  await expect(card.locator(".gap-details p").first()).toHaveText("Synthetic visible word task 2 Not right");
  // The note about how the mistake was matched is Sidekick's own. A parent never sees it.
  await expect(page.getByText("One synthetic reading response shows where support may help.")).toHaveCount(0);
  // The map opens on the area that needs support and counts it in the banner.
  await page.getByRole("searchbox", { name: "Find a skill" }).fill("");
  await expect(
    page.getByLabel("Skill picture").locator("dd").first(),
  ).toHaveText("1");
  await expect(
    page.locator(".skill-dots .skill-dot-needs_support"),
  ).toHaveCount(1);
  const area = page.locator(".skill-area-needs");
  await expect(area).toHaveCount(1);
  await expect(area).toHaveAttribute("aria-pressed", "true");
  await expect(area).toContainText("1 needs support");
  await expect(
    page
      .locator(".skill-map-panel")
      .getByRole("heading", { name: fixture.name, exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Send extra practice", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Try this together", exact: true }),
  ).toHaveCount(0);
  await expect(page.getByText("Steps checked", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Practicing now:", { exact: true })).toHaveCount(
    0,
  );
  const dashboard = await (
    await context.request.get(`/api/parent/dashboard/${family.kid.id}`)
  ).json();
  expect(
    dashboard.skills.find(
      (skill: { id: string }) => skill.id === fixture.subskillId,
    ).status,
  ).toBe("needs_support");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("child uploads remain available and nothing offers the old practice questions", async ({
  page,
  context,
}) => {
  await createFamily(context);
  const legacyRequests: string[] = [];
  page.on("request", (request) => {
    if (/\/api\/learning\/kid\/(next|submit|session\/)/.test(request.url()))
      legacyRequests.push(request.url());
  });
  await page.goto("/kid");
  await expect(page.getByRole("link", { name: /Upload work/ })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Practice my skills", exact: true }),
  ).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Upload work/ })).toBeVisible();
  await expect(page.locator(".learning-item")).toHaveCount(0);
  expect(legacyRequests).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("a parent sees how far the work on each answer got, where it went off, and Sidekick's own answer", async ({
  page,
  context,
}) => {
  const family = await createFamily(context);
  await mutate(context.request, "/api/session/picker");
  await enterParent(page);
  const base = `/api/learning/parent/${family.kid.id}/uploads`;
  const fixture = JSON.parse(await readFile(path.join(process.cwd(), "fixtures/math.json"), "utf8"));
  const text = (value: string | null) => ({ text: value, uncertain: false });
  const written = (question: string, steps: string[], answer: string | null, id: string) => ({
    ...fixture.problems[0],
    id,
    label: text(id),
    question: text(question),
    student_work: { steps: steps.map(text), final_answer: text(answer), selected_choice: text(null), status: "answered" },
  });
  const reading = (own: string, marks: string[], reached: string, slip: string | null) => ({
    working: "Worked out in steps.", own_answer: own, step_marks: marks, verdict: slip ? "incorrect" : "correct",
    reached, slip, confidence: 0.9, explanation: "Worked out and compared.",
  });
  // A made-up page as the server would send it back once every answer has been checked.
  const record = {
    id: "work-check",
    state: "completed",
    stage: "completed",
    pageCount: 1,
    problemCount: 4,
    createdAt: 1765500000,
    extraction: {
      ...fixture,
      source: "live",
      problems: [
        written("Leo has 12 1/2 feet of ribbon. He uses 2 3/4 feet for a small bow and 4 3/8 feet for a large bow. How much ribbon is left for the wreath?", ["12 1/2 = 12 4/8", "12 4/8 - 4 3/8 = 8 1/8"], "8 1/8", "1"),
        written("1/2 + 1/4 =", ["2/4 + 1/4 = 3/4"], "3/4", "2"),
        written("3/10 + 4/5 =", ["3/10 + 8/10 = 11/10"], "1 1/10", "3"),
        written("Circle the bigger group.", [], null, "4"),   // drawn on the page, so only the check saw it
      ],
    },
    answers: ["incorrect", "correct", "ungraded", "incorrect"],
    sharedMistake: "The math is right in 2 of these. Picking what to do is the tricky part.",
    problems: [
      { id: "a", grading: { correctness: "incorrect", source: "model", explanation: "Only the large bow was taken away.", work: reading("5 3/8", ["ok", "off"], "some", "Took away the large bow but not the small bow.") } },
      { id: "b", grading: { correctness: "correct", source: "deterministic", explanation: "Checked against the exact required response and representation.", work: reading("3/4", ["ok"], "finished", null) } },
      { id: "c", grading: { correctness: "ungraded", source: "none", explanation: "Two checks of this answer did not agree, so it is left for a grown-up to look at.", work: reading("11/10", ["ok"], "finished", null) } },
      { id: "d", grading: { correctness: "incorrect", source: "model", explanation: "The smaller group is circled.", work: reading("The group of 8", [], "none", "Circled the smaller group.") } },
    ],
  };
  await page.route(`**${base}?*`, (route) =>
    route.request().method() === "GET"
      ? route.fulfill({ status: 200, json: { uploads: [{ id: record.id, state: record.state, stage: record.stage, createdAt: record.createdAt, pageCount: 1, title: "Made-up page" }] } })
      : route.continue(),
  );
  await page.route(`**${base}/work-check`, (route) => route.fulfill({ status: 200, json: record }));
  await page.getByRole("button", { name: "Work", exact: true }).click();
  await page.getByRole("button", { name: "View work", exact: true }).click();
  const cards = page.locator(".homework-details .problem-card");
  await expect(cards).toHaveCount(4);
  await expect(page.locator(".homework-details").getByText("The math is right in 2 of these. Picking what to do is the tricky part.", { exact: true })).toBeVisible();
  // Not correct, decided by working the problem out: the step that goes off is named, with how far the work got.
  await expect(cards.nth(0).getByText("Not correct", { exact: true })).toBeVisible();
  await expect(cards.nth(0).getByRole("img", { name: "This step works", exact: true })).toHaveCount(1);
  await expect(cards.nth(0).getByText("Goes off here", { exact: true })).toBeVisible();
  await expect(cards.nth(0).getByText("Started on a right path, then stopped or went off", { exact: true })).toBeVisible();
  await expect(cards.nth(0).locator(".work-review-line", { hasText: "Where it went off" })).toContainText("Took away the large bow but not the small bow.");
  await expect(cards.nth(0).locator(".work-review-line", { hasText: "Sidekick’s answer" })).toContainText("5 3/8");
  await expect(cards.nth(0).getByText("Checked by working the problem out and comparing it with the written work.", { exact: true })).toBeVisible();
  // Correct, decided by exact math.
  await expect(cards.nth(1).getByText("All the way to a right answer", { exact: true })).toBeVisible();
  await expect(cards.nth(1).getByText("Checked with exact math, then compared with the written steps.", { exact: true })).toBeVisible();
  // No verdict: no marks on the steps, a plain line saying so, and Sidekick's own answer to compare.
  await expect(cards.nth(2).getByText("Not checked", { exact: true })).toBeVisible();
  await expect(cards.nth(2).locator(".step-mark")).toHaveCount(0);
  await expect(cards.nth(2).locator(".work-progress")).toHaveCount(0);
  await expect(cards.nth(2).getByText("Sidekick wasn’t sure about this one, so it didn’t guess. Take a quick look at it together.", { exact: true })).toBeVisible();
  await expect(cards.nth(2).locator(".work-review-line", { hasText: "Sidekick’s answer" })).toContainText("11/10");
  // A verdict never stands beside words saying the answer could not be read.
  await expect(cards.nth(3).getByText("Not correct", { exact: true })).toBeVisible();
  await expect(cards.nth(3).getByText("Sidekick checked this one on the page itself.", { exact: true })).toBeVisible();
  await mkdir("/tmp/sidekick-screens", { recursive: true });
  await page.locator(".homework-details").screenshot({ path: "/tmp/sidekick-screens/work-check-parent.png" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("parent uploads show saved processing progress, authorize the private original, and support deletion", async ({
  page,
  context,
}) => {
  const family = await createFamily(context);
  await mutate(context.request, "/api/session/picker");
  await enterParent(page);
  await page.getByRole("button", { name: "Work", exact: true }).click();
  const base = `/api/learning/parent/${family.kid.id}/uploads`;
  const saved = page.waitForResponse(
    (response) =>
      response.url().endsWith(base) && response.request().method() === "POST",
  );
  await page
    .getByLabel("Upload work", { exact: true })
    .setInputFiles(
      path.join(process.cwd(), "fixtures/pages/math-worksheet.png"),
    );
  const savedResponse = await saved;
  expect(savedResponse.status()).toBe(200);
  const upload = await savedResponse.json();
  expect(["pending", "processing", "completed"]).toContain(upload.state);
  await expect(
    page.getByRole("heading", { name: "What we read", exact: true }),
  ).toBeVisible();
  // The work opens right under its own row, without the child's greeting, and folds away again.
  const entry = page.locator(".homework-entry").first();
  await expect(entry.locator(".homework-details .problem-card").first()).toBeVisible();
  // The parent's compact results retain the full list, and offer no file meant for a computer.
  await expect(entry.locator(".homework-details .problem-card")).toHaveCount(4);
  await expect(entry.locator(".problem-tile")).toHaveCount(0);
  await expect(entry.getByText(/JSON|download/i)).toHaveCount(0);
  await expect(entry).not.toContainText(/extraction|analysis|pending|processing/i);
  await expect(
    entry.getByRole("button", { name: "Hide work", exact: true }).first(),
  ).toHaveAttribute("aria-expanded", "true");
  await expect(
    page.getByRole("heading", { name: "Nice work, Alex.", exact: true }),
  ).toHaveCount(0);
  const privateFile = `${base}/${upload.id}/file`;
  await expect(
    page.getByRole("link", { name: "Open the original", exact: true }),
  ).toHaveAttribute("href", privateFile);
  const original = await context.request.get(privateFile);
  expect(original.status()).toBe(200);
  expect(original.headers()["cache-control"]).toContain("no-store");
  expect(original.headers()["content-type"]).toContain("image/png");
  // The counts sit at the top of the same page and catch up once the work has been read.
  await expect(page.locator(".portal-stat dd")).toHaveText(["4", "0", "4"]);
  await expect(
    page.getByRole("button", { name: "Delete upload", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const hiddenInputSize = await page
    .locator(".upload-file-label input")
    .evaluate((input) => {
      const { width, height } = input.getBoundingClientRect();
      return { width, height };
    });
  expect(hiddenInputSize.width).toBeLessThanOrEqual(1);
  expect(hiddenInputSize.height).toBeLessThanOrEqual(1);
  const siblingResponse = await mutate(
    context.request,
    "/api/parent/profiles",
    { firstName: "Maya", grade: "1", avatarKey: "owl" },
  );
  const sibling = await siblingResponse.json();
  expect(
    (
      await context.request.get(
        `/api/learning/parent/${sibling.id}/uploads/${upload.id}/file`,
      )
    ).status(),
  ).toBe(404);
  await page
    .getByRole("button", { name: "Delete upload", exact: true })
    .click();
  await expect(
    page.getByRole("alertdialog", { name: "Delete uploaded work" }),
  ).toContainText("any lesson made from it. The skill map will change too. You can’t undo this.");
  await page
    .getByRole("button", { name: "Yes, delete it", exact: true })
    .click();
  await expect(
    page.getByText("No work has been uploaded for this child yet.", {
      exact: true,
    }),
  ).toBeVisible();
  expect((await context.request.get(privateFile)).status()).toBe(404);
});
