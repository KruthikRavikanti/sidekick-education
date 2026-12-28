import { test, expect } from "@playwright/test";
import { PASSWORD, PIN } from "./helpers";

// A new parent is walked from sign-up to their child's first upload: each stop points at the
// real button, moves on when the parent presses it, and never stands in the way of a click.
test("the quick tour walks a new parent from sign-up to their child's first upload", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/signup");
  await page.getByLabel("Email", { exact: true }).fill(`tour-${Date.now()}@example.com`);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Who’s learning today?" })).toBeVisible({ timeout: 45_000 });

  const tour = page.getByRole("region", { name: "Quick tour" });
  await expect(tour.getByRole("heading", { name: "Welcome to Sidekick!" })).toBeVisible();
  await tour.getByRole("button", { name: "Show me", exact: true }).click();
  await expect(tour.getByRole("heading", { name: "Start in Parent" })).toBeVisible();
  await expect(tour).toContainText("2 of 5");

  await page.getByRole("button", { name: /Parent.*PIN protected/ }).click();
  await page.getByLabel("Account password", { exact: true }).fill(PASSWORD);
  await page.getByLabel("New PIN", { exact: true }).fill(PIN);
  await page.getByLabel("Confirm PIN", { exact: true }).fill(PIN);
  await page.getByRole("button", { name: "Save parent PIN", exact: true }).click();
  await page.getByLabel("Parent PIN", { exact: true }).fill(PIN);
  await page.getByRole("button", { name: "Enter parent mode", exact: true }).click();

  await expect(tour.getByRole("heading", { name: "Add your child" })).toBeVisible();
  await expect(tour).toContainText("3 of 5");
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
  await expect(tour).toContainText("4 of 5");
  await page.getByRole("button", { name: /Robin/ }).click();

  await expect(page.getByRole("heading", { name: "Hey, Robin!" })).toBeVisible();
  await expect(tour.getByRole("heading", { name: "Upload their work" })).toBeVisible();
  await tour.getByRole("button", { name: "Finish tour", exact: true }).click();
  await expect(tour).toHaveCount(0);

  // Finished stays finished, and "Take the quick tour" plays it again from the start.
  await page.reload();
  await expect(page.getByRole("heading", { name: "Hey, Robin!" })).toBeVisible();
  await expect(tour).toHaveCount(0);
  await page.getByRole("button", { name: "Switch profile", exact: true }).click();
  await page.getByRole("button", { name: "Take the quick tour", exact: true }).click();
  await expect(tour.getByRole("heading", { name: "Welcome to Sidekick!" })).toBeVisible();
  await tour.getByRole("button", { name: "Skip tour", exact: true }).click();
  await expect(tour).toHaveCount(0);
});
