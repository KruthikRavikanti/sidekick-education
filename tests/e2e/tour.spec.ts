import { test, expect, type Page } from "@playwright/test";
import { PASSWORD, PIN, createFamily, resetSignupLimit } from "./helpers";

// The quick tour is only for new families: it starts by itself while a family has no child, each stop
// is a small card beside the real button that moves on when the parent presses it, and a family that
// already has a child never sees it.

async function signUp(page: Page) {
  await resetSignupLimit();
  const email = `tour-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`;
  await page.goto("/signup");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Who’s learning today?" })).toBeVisible({ timeout: 45_000 });
  return email;
}

test("a family that already has a child never sees the quick tour", async ({ page, context }) => {
  await createFamily(context);
  await page.goto("/kid");
  await expect(page.getByRole("heading", { name: "Hey, Alex!" })).toBeVisible();
  const tour = page.getByRole("region", { name: "Quick tour" });
  await expect(tour).toHaveCount(0);
  await page.getByRole("button", { name: "Switch profile", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Who’s learning today?" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Alex/ })).toBeVisible();
  await expect(tour).toHaveCount(0);
  await expect(page.getByRole("button", { name: /quick tour/i })).toHaveCount(0);
});

test("the quick tour walks a new family from sign-up to their child's first upload", async ({ page }) => {
  test.setTimeout(90_000);
  await signUp(page);
  const tour = page.getByRole("region", { name: "Quick tour" });
  await expect(tour.getByRole("heading", { name: "Welcome to Sidekick!" })).toBeVisible();
  await expect(tour).toContainText("1 of 4");

  await page.getByRole("button", { name: /Parent.*PIN protected/ }).click();
  await page.getByLabel("Account password", { exact: true }).fill(PASSWORD);
  await page.getByLabel("New PIN", { exact: true }).fill(PIN);
  await page.getByLabel("Confirm PIN", { exact: true }).fill(PIN);
  await page.getByRole("button", { name: "Save parent PIN", exact: true }).click();
  await page.getByLabel("Parent PIN", { exact: true }).fill(PIN);
  await page.getByRole("button", { name: "Enter parent mode", exact: true }).click();

  await expect(tour.getByRole("heading", { name: "Add your child" })).toBeVisible();
  await expect(tour).toContainText("2 of 4");
  await page.getByRole("button", { name: "Add child", exact: true }).click();
  // The card steps aside while the form is open.
  await expect(tour).toHaveCount(0);
  await page.getByLabel("First name or nickname").fill("Robin");
  await page.getByLabel("Grade", { exact: true }).selectOption("3");
  await page.getByRole("radio", { name: "Fox", exact: true }).click();
  await page.getByRole("button", { name: "Add child", exact: true }).click();

  await expect(tour.getByRole("heading", { name: "Open their space" })).toBeVisible();
  await page.getByRole("button", { name: "Switch profile", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Who’s learning today?" })).toBeVisible();
  await expect(tour.getByRole("heading", { name: "Open their space" })).toBeVisible();
  await expect(tour).toContainText("3 of 4");
  await page.getByRole("button", { name: /Robin/ }).click();

  await expect(page.getByRole("heading", { name: "Hey, Robin!" })).toBeVisible();
  await expect(tour.getByRole("heading", { name: "Upload their work" })).toBeVisible();
  await expect(tour).toContainText("4 of 4");
  await tour.getByRole("button", { name: "Finish tour", exact: true }).click();
  await expect(tour).toHaveCount(0);

  // Finished stays finished, and now that the family has a child there is no tour anywhere.
  await page.reload();
  await expect(page.getByRole("heading", { name: "Hey, Robin!" })).toBeVisible();
  await expect(tour).toHaveCount(0);
  await page.getByRole("button", { name: "Switch profile", exact: true }).click();
  await expect(page.getByRole("button", { name: /Robin/ })).toBeVisible();
  await expect(tour).toHaveCount(0);
  await expect(page.getByRole("button", { name: /quick tour/i })).toHaveCount(0);
});

test("a new family can skip the tour; it comes back only while they still have no child", async ({ page }) => {
  const email = await signUp(page);
  const tour = page.getByRole("region", { name: "Quick tour" });
  await tour.getByRole("button", { name: "Skip tour", exact: true }).click();
  await expect(tour).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Who’s learning today?" })).toBeVisible();
  await expect(tour).toHaveCount(0);

  // Logging out starts this browser fresh, so the next sign-in of a family with no child gets it again.
  await page.getByRole("button", { name: "Log out", exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(tour.getByRole("heading", { name: "Welcome to Sidekick!" })).toBeVisible();
});
