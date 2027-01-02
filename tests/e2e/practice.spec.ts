import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { test, expect, type Page } from "@playwright/test";
import { createFamily, mutate, PIN } from "./helpers";
import { solve, type Question, type Way } from "./practice-solver";

const execute = promisify(execFile);

// Reads the bank and marks from the isolated test database. The browser itself never gets a right answer.
async function bank<T>(kidId: string, ...args: string[]) {
  const database = process.env.SIDEKICK_E2E_DATABASE_URL;
  expect(database, "Playwright must provide its isolated database URL").toBeTruthy();
  const { stdout } = await execute("backend/.venv/bin/python", ["tests/e2e/practice_fixture.py", database!, kidId, ...args], { maxBuffer: 1 << 24 });
  return JSON.parse(stdout || "null") as T;
}
const next = (page: Page) => page.getByRole("button", { name: /^(Next|Finish)$/ });
const onStone = (page: Page, done: number) => expect(page.locator(".px-past")).toHaveCount(done);

// One question for every element: 38 of them, and two more to make four sets of ten.
const EACH = [
  "K.CC.B.4_spot1", "K.CC.A.1_spot1", "K.CC.A.2_spot1", "K.CC.A.3_spot1", "K.CC.B.5_spot1", "unitK-1_test1_q05", "unitK-1_test1_q08", "unitK-1_test1_q10", "K.CC.B.4_set1_q05", "K.CC.C.6_spot1",
  "unitK-2_test1_q06", "K.G.B.5_spot1", "K.G.B.6_spot1", "unitK-3_test2_q02", "K.OA.A.2_spot1", "K.OA.A.3_spot1", "unitK-4_test1_q08", "unitK-5_test1_q07", "unitK-6_test1_q04", "GA-K-PAR.6.1_spot1",
  "GA-K-NR.1.4_spot1", "unit1-1_test1_q08", "unit1-1_test2_q02", "unit1-2_test1_q02", "unit1-3_test1_q06", "1.NBT.B.2_set1_q09", "1.MD.B.3_spot1", "1.G.A.3_spot1", "unit1-8_test1_q06", "unit2-4_test1_q06",
  "unit2-8_test1_q09", "GA-2-GSR.7.2_spot1", "unit3-7_test1_q05", "unit3-9_test1_q06", "unit5-6_test1_q08", "6.RP.A.1_spot1", "6.RP.A.3_spot1", "6.EE.B.8_spot1", "4.NF.C.6_set1_q03", "7.EE.B.4_spot1",
];
const WAYS: Way[] = ["drag", "tap", "keys", "drag"];

test("every element works by dragging, tapping and the keyboard, and never opens ready", async ({ page, context }) => {
  test.setTimeout(240_000);
  const family = await createFamily(context);
  for (const [round, way] of WAYS.entries()) {
    const ten = EACH.slice(round * 10, round * 10 + 10);
    const set = await bank<string>(family.kid.id, "start", ...ten);
    await page.goto(`/kid/practice/test/${set}`);
    for (const [index, id] of ten.entries()) {
      await onStone(page, index);
      const question = await bank<Question>(family.kid.id, "question", id);
      await expect(next(page), `${id} opens unanswered`).toBeDisabled();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${id} fits the phone`).toBeLessThanOrEqual(1);
      await solve(page, question, way);
      await expect(next(page), `${id} is ready`).toBeEnabled();
      if (index === 0) {
        // Start over puts the board back, and Next goes off again.
        await page.getByRole("button", { name: "Start over" }).click();
        await expect(next(page)).toBeDisabled();
        await solve(page, question, way);
      }
      await next(page).click();
    }
    await expect(page).toHaveURL(/\/done$/);
    const marks = await bank<{ id: string; result: string }[]>(family.kid.id, "marks", set);
    expect(marks.filter((mark) => mark.result !== "right"), way).toEqual([]);
  }
});

test("a kindergartner hears the card they tap, and never another card", async ({ page, context }) => {
  // The words the page asks the voice for, whether or not this machine has one.
  await page.addInitScript(() => {
    const said: string[] = [];
    Object.assign(window, { said });
    window.speechSynthesis.speak = (line) => void said.push(line.text);
  });
  const heard = () => page.evaluate(() => (window as unknown as { said: string[] }).said);
  /** What is said after a tap, on its own. */
  const tap = async (target: string) => {
    await page.evaluate(() => void (window as unknown as { said: string[] }).said.splice(0));
    await page.locator(target).first().click();
    return heard();
  };
  const family = await createFamily(context);
  // Four pictures and then five numbers to match, and shapes to sort into bins with names.
  const set = await bank<string>(family.kid.id, "start", "K.CC.A.3_set1_q03", "K.G.B.4_spot1", ...EACH.slice(0, 8));
  await page.goto(`/kid/practice/test/${set}`);
  await expect(page.locator(".px-question")).toBeVisible();
  await expect.poll(heard).toContain("Count each group. Match it to its number.");
  expect(await tap('[data-piece="L:c1"]')).toEqual([]);
  await page.keyboard.press("Escape");
  // Two cards in a row: both are said, also the second one, which puts the pair together.
  expect(await tap('[data-piece="R:m1"]')).toEqual(["4"]);
  expect(await tap('[data-piece="R:m2"]')).toHaveLength(1);
  await page.keyboard.press("Escape");
  // One button says the question and every card, and moves nothing.
  const board = await page.locator(".px-stage").innerHTML();
  await page.evaluate(() => void (window as unknown as { said: string[] }).said.splice(0));
  await page.getByRole("button", { name: "Read it to me" }).click();
  expect((await heard()).length).toBeGreaterThan(4);
  expect(await page.locator(".px-stage").innerHTML()).toBe(board);
  // A stray tap on the one button that works skips nothing: it asks first, out loud.
  await page.getByRole("button", { name: "I haven’t learned this yet" }).click();
  await expect.poll(heard).toContain("Are you sure? You can try it.");
  await page.getByRole("button", { name: "I’ll try it" }).click();
  await onStone(page, 0);
  await page.getByRole("button", { name: "I haven’t learned this yet" }).click();
  await page.getByRole("button", { name: "I haven’t learned it", exact: true }).click();
  await onStone(page, 1);
  await expect.poll(heard).toContain("Count the sides. Sort the shapes.");
  expect(await tap('[data-piece="c1"]')).toEqual([]);
  expect(await tap(".px-bin-name")).toEqual(["4 sides"]);
});

test("a child with nothing to upload practices, and what they miss reaches the parent, a game and the next day", async ({ page, context }) => {
  test.setTimeout(240_000);
  const family = await createFamily(context);
  const seen: string[] = [];
  page.on("response", async (response) => {
    if (/\/api\/practice\/kid\/tests\/[0-9a-f]+(\/answers)?$/.test(response.url()) && response.request().method() !== "GET") seen.push(await response.text().catch(() => ""));
  });
  const kidWords = async () => expect(await page.locator("main").innerText()).not.toMatch(/\b(tests?|quiz(zes)?|gaps?|behind|failed|needs support)\b/i);

  await page.goto("/kid");
  await page.getByRole("link", { name: /^Practice/ }).click();
  await expect(page.getByRole("heading", { name: "Pick a grade", exact: true })).toBeVisible();
  await kidWords();
  await page.getByRole("link", { name: "Grade 3, your grade", exact: true }).click();
  await kidWords();
  await page.getByRole("button", { name: /^Multiplication and division/ }).click();
  await page.getByRole("button", { name: /^Equal groups/ }).click();
  await expect(page).toHaveURL(/\/kid\/practice\/test\/[0-9a-f]+$/);
  const set = page.url().split("/").pop()!;
  const { questions } = await bank<{ questions: string[] }>(family.kid.id, "plan", set);

  for (const [index, id] of questions.entries()) {
    await onStone(page, index);
    if (index === 1) {
      // A fast second tap saves nothing twice, and an answer can't be sent back in.
      const question = await bank<Question>(family.kid.id, "question", id);
      await solve(page, question);
      await next(page).dblclick();
    } else if (index === 3) {
      // Leaving in the middle keeps the place.
      await page.getByRole("link", { name: "Save and leave", exact: true }).click();
      await page.getByRole("link", { name: /Keep going Equal groups/ }).click();
      await onStone(page, 3);
      await page.getByRole("button", { name: "I haven’t learned this yet", exact: true }).click();
    } else if (index > 6) await page.getByRole("button", { name: "I haven’t learned this yet", exact: true }).click();
    else if (index === 2) {
      // Something else is picked while these are half done: finish them first, or start over there.
      await page.goto("/kid/practice/3");
      await page.getByRole("button", { name: /^Fractions/ }).click();
      await page.getByRole("button", { name: /^What is a fraction/ }).click();
      await expect(page.getByRole("heading", { name: "Finish Equal groups first, or start this one?", exact: true })).toBeVisible();
      await page.getByRole("button", { name: "Keep going", exact: true }).click();
      await onStone(page, 2);
      await solve(page, await bank<Question>(family.kid.id, "question", id));
      await next(page).click();
    } else if (index === 5) {
      // One real miss, sent the way the page sends it.
      const wrong = await bank<{ answer: unknown; skill: string }>(family.kid.id, "wrong", id);
      expect((await mutate(context.request, `/api/practice/kid/tests/${set}/answers`, { position: 6, answer: wrong.answer })).ok()).toBeTruthy();
      await page.reload();
    } else {
      await solve(page, await bank<Question>(family.kid.id, "question", id));
      await next(page).click();
    }
  }
  await expect(page.getByRole("heading", { name: "Nice work! You’re getting there.", exact: true })).toBeVisible();
  await expect(page.getByText("You got 5 of 10 on Equal groups.", { exact: true })).toBeVisible();
  await kidWords();
  // Nothing the browser got on the way said what was right.
  expect(seen.length).toBeGreaterThan(6);
  for (const body of seen.map((text) => JSON.parse(text)))
    for (const part of [body, body.question ?? {}]) for (const secret of ["right", "check", "answerShown", "pictureNote", "result"]) expect(part).not.toHaveProperty(secret);

  await page.getByRole("link", { name: "See my answers", exact: true }).click();
  await expect(page.locator(".px-was-wrong")).toHaveCount(1);
  await expect(page.locator(".px-was-not_learned")).toHaveCount(4);
  await expect(page.locator(".px-was-right .px-verdict").first()).toHaveText("Right");
  await kidWords();

  // The next day the home screen asks for the same topic again, with new puzzles.
  await bank(family.kid.id, "age", "1");
  await page.goto("/kid");
  await page.getByRole("button", { name: /Try again Equal groups/ }).click();
  await expect(page).toHaveURL(/\/kid\/practice\/test\/[0-9a-f]+$/);
  const again = page.url().split("/").pop()!;
  expect(again).not.toBe(set);
  const second = await bank<{ questions: string[] }>(family.kid.id, "plan", again);
  expect(second.questions.filter((id) => questions.includes(id))).toEqual([]);

  await page.goto("/profiles");
  await page.goto("/parent/unlock");
  await page.getByLabel("Parent PIN", { exact: true }).fill(PIN);
  await page.getByRole("button", { name: /Enter parent mode/ }).click();
  await page.getByRole("button", { name: "Tests", exact: true }).click();
  await page.getByRole("button", { name: /5 of 10/ }).click();
  await expect(page.getByRole("heading", { name: "What Sidekick is doing about it", exact: true })).toBeVisible();
  await expect(page.locator(".px-answered")).toHaveCount(10);
  await page.locator(".px-doing dd button").first().click();
  const skill = page.locator(".skill-card-check_again, .skill-card-new_to_them").first();
  await expect(skill).toContainText("Alex got");
  await skill.getByRole("button", { name: /^Practice test, .*: \d of \d right(, \d new to them)?$/ }).click();
  await expect(page.getByRole("heading", { name: /^Alex got 5 of 10 on / })).toBeVisible();
});

test("a parent sends a unit, takes one back, and the child finds the other on their home", async ({ page, context }) => {
  const family = await createFamily(context);
  expect((await mutate(context.request, "/api/session/picker")).ok()).toBeTruthy();
  await page.goto("/parent/unlock");
  await page.getByLabel("Parent PIN", { exact: true }).fill(PIN);
  await page.getByRole("button", { name: /Enter parent mode/ }).click();
  await page.getByRole("button", { name: "Tests", exact: true }).click();
  await expect(page.getByText("Alex hasn’t taken a practice test yet.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Send Fractions", exact: true }).click();
  await page.getByRole("button", { name: "Send Graphs", exact: true }).click();
  await page.getByRole("button", { name: "Take back Graphs", exact: true }).click();
  await expect(page.getByRole("button", { name: "Send Graphs", exact: true })).toBeVisible();
  await page.getByLabel(/Units in/).selectOption("K");
  await expect(page.getByRole("heading", { name: /Counting/ }).first()).toBeVisible();

  expect((await mutate(context.request, "/api/session/kid", { profileId: family.kid.id })).ok()).toBeTruthy();
  await page.goto("/kid");
  const sent = page.getByRole("link", { name: /10 puzzles for you/ });
  await expect(sent).toHaveCount(1);
  await expect(sent).toContainText("Fractions");
  await sent.click();
  await onStone(page, 0);
  await expect(page.locator(".px-question")).toBeVisible();
});

test("a child shows what they know over a whole grade, in parts, and it reaches the skill map", async ({ page, context }) => {
  test.setTimeout(120_000);
  const family = await createFamily(context);
  const kidWords = async () => expect(await page.locator("main").innerText()).not.toMatch(/\b(tests?|quiz(zes)?|gaps?|behind|failed|needs support|check-up|grade 2)\b/i);
  const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  const how = page.getByText(/^You know \d+ of 29 topics in Grade 3\.$/);

  await page.goto("/kid");
  await page.getByRole("link", { name: "Show what you know", exact: true }).click();
  await expect(page.getByText("4 parts, 10 puzzles each. Stop after any part.", { exact: true })).toBeVisible();
  await kidWords();
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await onStone(page, 0);
  await expect(page.getByText("Part 1 of 4", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "I haven’t learned this yet", exact: true }).click();
  await onStone(page, 1);
  // Leaving in the middle of a part keeps the place.
  await page.getByRole("link", { name: "Save and leave", exact: true }).click();
  await page.getByRole("link", { name: /Keep going Show what you know Part 1 of 4, 9 puzzles left/ }).click();
  await onStone(page, 1);

  // Fractions are missed every time, and so is the one thing from the year before that they build on.
  const missed = ["3.NF.A.1", "3.NF.A.2", "2.G.A.3"];
  const first = page.url().split("/").pop()!;
  const { topics, questions } = await bank<{ topics: string[]; questions: string[] }>(family.kid.id, "plan", first);
  for (const [index, id] of questions.entries()) {
    if (index === 0) continue;
    await onStone(page, index);
    if (missed.includes(topics[index])) {
      const wrong = await bank<{ answer: unknown }>(family.kid.id, "wrong", id);
      expect((await mutate(context.request, `/api/practice/kid/tests/${first}/answers`, { position: index + 1, answer: wrong.answer })).ok()).toBeTruthy();
      await page.reload();
    } else {
      await solve(page, await bank<Question>(family.kid.id, "question", id));
      await next(page).click();
    }
  }
  await expect(page.getByRole("heading", { name: "Part 1 is done!", exact: true })).toBeVisible();
  await expect(page.getByText(/You know|You got/)).toHaveCount(0);   // nothing says how it is going yet
  await kidWords();
  await page.getByRole("link", { name: "Back to my page", exact: true }).click();
  await page.getByRole("button", { name: /Keep going Show what you know Part 2 of 4, 10 puzzles/ }).click();
  await expect(page.getByText("Part 2 of 4", { exact: true })).toBeVisible();
  await onStone(page, 0);

  const last = await bank<string>(family.kid.id, "checkup", "3", "3", ...missed);
  await page.goto(`/kid/practice/test/${last}/done`);
  await expect(how).toBeVisible();
  await expect(page.getByRole("heading", { name: "What you showed us", exact: true })).toBeVisible();
  await kidWords();
  await fits();
  // Where to start is open already, and every unit opens like on the grade's own page.
  await expect(page.locator(".px-open-unit .px-says-learn").first()).toBeVisible();
  const fractions = page.getByRole("button", { name: /^Fractions/ });
  if ((await fractions.getAttribute("aria-expanded")) === "false") await fractions.click();
  await expect(page.locator(".px-open-unit")).toHaveCount(1);
  await expect(page.locator(".px-open-unit .px-says-learn")).toHaveCount(2);
  await page.getByRole("link", { name: "See my answers", exact: true }).click();
  await expect(page.locator(".px-answered")).toHaveCount(40);
  await page.getByRole("link", { name: "Results", exact: true }).click();
  // A tap on a topic starts its puzzles.
  await page.locator(".px-open-unit .px-topic").first().click();
  await expect(page).toHaveURL(/\/kid\/practice\/test\/[0-9a-f]+$/);
  await page.goto("/kid/practice/3");
  await expect(how).toBeVisible();
  await expect(page.getByRole("button", { name: "Do it again", exact: true })).toBeVisible();

  await page.goto("/profiles");
  await page.goto("/parent/unlock");
  await page.getByLabel("Parent PIN", { exact: true }).fill(PIN);
  await page.getByRole("button", { name: /Enter parent mode/ }).click();
  await expect(page.locator(".skill-dots .skill-dot-needs_support")).not.toHaveCount(0);
  expect(await page.locator(".skill-dots .skill-dot:not(.skill-dot-unseen)").count()).toBeGreaterThan(20);
  // From a skill on the map to the check-up it was seen in.
  const skill = page.locator(".skill-card-needs_support").first();
  await skill.getByRole("button", { name: /^Practice test, / }).click();
  await expect(page.getByRole("heading", { name: /^Alex knows \d+ of 29 topics$/ })).toBeVisible();
  await expect(page.getByText(/^Grade 3 check-up, .* Alex picked this\.$/)).toBeVisible();
  await expect(page.locator(".px-whole-grade .px-says-learn")).not.toHaveCount(0);
  await fits();
  await page.getByRole("button", { name: "Tests", exact: true }).first().click();
});

test("a parent sends the check-up, sees how far it is, and takes it back without losing the finished part", async ({ page, context }) => {
  const family = await createFamily(context);
  const asParent = async () => {
    expect((await mutate(context.request, "/api/session/picker")).ok()).toBeTruthy();
    await page.goto("/parent/unlock");
    await page.getByLabel("Parent PIN", { exact: true }).fill(PIN);
    await page.getByRole("button", { name: /Enter parent mode/ }).click();
  };
  await asParent();
  // A child with nothing uploaded: the empty map points to it.
  await page.getByRole("button", { name: "Send a check-up on the whole grade", exact: true }).click();
  await page.getByRole("button", { name: "Send Grade 3 check-up", exact: true }).click();
  await expect(page.getByText("Sent. Not started yet.")).toBeVisible();

  expect((await mutate(context.request, "/api/session/kid", { profileId: family.kid.id })).ok()).toBeTruthy();
  await page.goto("/kid");
  await page.getByRole("button", { name: /^Show what you know Grade 3 Part 1 of 4, 10 puzzles\./ }).click();
  await expect(page.getByText("Part 1 of 4", { exact: true })).toBeVisible();
  await bank(family.kid.id, "checkup", "3", "1");

  await asParent();
  await page.getByRole("button", { name: "Tests", exact: true }).click();
  await expect(page.getByText("Alex has done 10 of 40.")).toBeVisible();
  await page.getByRole("button", { name: "Take back Grade 3 check-up", exact: true }).click();
  await expect(page.getByText(/the parts they finished still count/)).toBeVisible();
  await page.getByRole("button", { name: "Yes, take it back", exact: true }).click();
  await expect(page.getByRole("button", { name: "Send Grade 3 check-up", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /Grade 3 check-up .*You sent this\. 1 of 4 parts done\. 10 of 10 topics/ })).toBeVisible();
});
