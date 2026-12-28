import { test, expect, type Page } from "@playwright/test";
import { PASSWORD, PIN, createFamily, resetSignupLimit } from "./helpers";

// The quick tour is only for new families: one small pop-up that goes with the parent from button to
// button, from the profile picker to their child's first upload. A family with a child never sees it.

const card = (page: Page) => page.getByRole("region", { name: "Quick tour" });

async function signUp(page: Page) {
  await resetSignupLimit();
  const email = `tour-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`;
  await page.goto("/signup");
  // This button comes once the page is ready: an email typed before that is cleared again.
  await expect(page.getByRole("button", { name: "Continue with Google", exact: true })).toBeVisible();
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Who’s learning today?" })).toBeVisible({ timeout: 45_000 });
  return email;
}

/** The pop-up is at this stop, says it in a few words, is on the screen, and is off everything the parent has to press or fill in there. */
async function stop(page: Page, target: string, step: number, title: string) {
  const tour = card(page);
  await expect(tour.getByRole("heading", { name: title, exact: true })).toBeVisible();
  await expect(tour.getByRole("img", { name: `Step ${step} of 5`, exact: true })).toBeVisible();
  const words = (await tour.locator("h2, p").allInnerTexts()).join(" ").split(/\s+/);
  expect(words.length, words.join(" ")).toBeLessThanOrEqual(10);
  await expect(async () => {
    const popup = (await tour.boundingBox())!;
    const screen = page.viewportSize()!;
    expect(popup.x).toBeGreaterThanOrEqual(0);
    expect(popup.x + popup.width).toBeLessThanOrEqual(screen.width);
    expect(popup.y).toBeGreaterThanOrEqual(0);
    expect(popup.y + popup.height).toBeLessThanOrEqual(screen.height);
    const place = page.locator(`[data-tour="${target}"]`);
    const inside = await place.locator("input, select, button").all();
    for (const control of inside.length ? inside : [place]) {
      const box = (await control.boundingBox())!;
      const apart =
        popup.y >= box.y + box.height || popup.y + popup.height <= box.y ||
        popup.x >= box.x + box.width || popup.x + popup.width <= box.x;
      expect(apart, "the pop-up covers what it points at").toBe(true);
    }
  }).toPass({ timeout: 5_000 });
}

async function walk(page: Page) {
  const tour = card(page);
  await signUp(page);
  await stop(page, "parent", 1, "Welcome!");
  await page.getByRole("button", { name: /Parent.*PIN protected/ }).click();

  await stop(page, "pin-new", 2, "Make a PIN");
  await page.getByLabel("Account password", { exact: true }).fill(PASSWORD);
  await page.getByLabel("New PIN", { exact: true }).fill(PIN);
  await page.getByLabel("Confirm PIN", { exact: true }).fill(PIN);
  await page.getByRole("button", { name: "Save parent PIN", exact: true }).click();
  await stop(page, "pin", 2, "Enter your PIN");
  await page.getByLabel("Parent PIN", { exact: true }).fill(PIN);
  await page.getByRole("button", { name: "Enter parent mode", exact: true }).click();

  await stop(page, "add-child", 3, "Tap Add child");
  await page.getByRole("button", { name: "Add child", exact: true }).click();
  await stop(page, "child-form", 3, "Name, grade, picture");
  await page.getByLabel("First name or nickname").fill("Robin");
  await page.getByLabel("Grade", { exact: true }).selectOption("3");
  await page.getByRole("radio", { name: "Fox", exact: true }).click();
  await page.getByRole("button", { name: "Add child", exact: true }).click();

  await stop(page, "switch", 4, "All set!");
  await page.getByRole("button", { name: "Switch profile", exact: true }).click();
  await stop(page, "kid", 4, "Tap Robin");
  await page.getByRole("button", { name: /Robin/ }).click();

  await expect(page.getByRole("heading", { name: "Hey, Robin!" })).toBeVisible();
  await stop(page, "upload", 5, "Upload their homework");
  await tour.getByRole("button", { name: "Got it", exact: true }).click();
  await expect(tour).toHaveCount(0);
}

test("a family that already has a child never sees the quick tour", async ({ page, context }) => {
  await createFamily(context);
  await page.goto("/kid");
  await expect(page.getByRole("heading", { name: "Hey, Alex!" })).toBeVisible();
  await expect(card(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Switch profile", exact: true }).click();
  await expect(page.getByRole("button", { name: /Alex/ })).toBeVisible();
  await expect(card(page)).toHaveCount(0);
});

test("the quick tour walks a new family from sign-up to their child's first upload", async ({ page }) => {
  test.setTimeout(90_000);
  await walk(page);
  // Finished stays finished, and now that the family has a child there is no tour anywhere.
  await page.reload();
  await expect(page.getByRole("heading", { name: "Hey, Robin!" })).toBeVisible();
  await expect(card(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Switch profile", exact: true }).click();
  await expect(page.getByRole("button", { name: /Robin/ })).toBeVisible();
  await expect(card(page)).toHaveCount(0);
});

for (const [name, size, mobile] of [
  ["a laptop", { width: 1366, height: 768 }, false],
  ["a short phone screen", { width: 375, height: 640 }, true],
] as const)
  test(`the quick tour fits ${name} too`, async ({ browser }) => {
    test.setTimeout(90_000);
    const context = await browser.newContext({ viewport: size, isMobile: mobile, hasTouch: mobile, baseURL: "http://localhost:3000" });
    await walk(await context.newPage());
    await context.close();
  });

test("a new family gets the tour in a browser where another family is done with it", async ({ page, context }) => {
  await signUp(page);
  await card(page).getByRole("button", { name: "Skip tour", exact: true }).click();
  await expect(card(page)).toHaveCount(0);
  // The first family's sign-in ends without anyone pressing Log out.
  await context.clearCookies();
  await signUp(page);
  await stop(page, "parent", 1, "Welcome!");
});

test("a new family can skip the tour; it comes back only while they still have no child", async ({ page }) => {
  const email = await signUp(page);
  const tour = card(page);
  await tour.getByRole("button", { name: "Skip tour", exact: true }).click();
  await expect(tour).toHaveCount(0);
  // Without the pop-up, the page itself says where to start.
  await expect(page.getByText("add your first child", { exact: false })).toBeVisible();
  await page.reload();
  await expect(page.getByText("add your first child", { exact: false })).toBeVisible();
  await expect(tour).toHaveCount(0);

  // Logging out starts this browser fresh, so the next sign-in of a family with no child gets it again.
  await page.getByRole("button", { name: "Log out", exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await stop(page, "parent", 1, "Welcome!");
});
