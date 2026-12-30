import { test, expect, type Page } from "@playwright/test";
import { mutate, ORIGIN, PASSWORD, PIN } from "./helpers";

// Replace only Google's external authorization screen. The real start/callback,
// browser cookies, one-use state, CSRF, sessions and parent PIN gates still run.
async function googleResponse(page: Page, code: string | null) {
  await page.route("https://accounts.google.com/o/oauth2/v2/auth**", async (route) => {
    const authorization = new URL(route.request().url());
    const state = authorization.searchParams.get("state");
    expect(state).toBeTruthy();
    expect(authorization.searchParams.get("nonce")).toBeTruthy();
    expect(authorization.searchParams.get("code_challenge")).toBeTruthy();
    expect(authorization.searchParams.get("code_challenge_method")).toBe("S256");
    const callback = new URL("/api/auth/google/callback", ORIGIN);
    callback.searchParams.set("state", state!);
    callback.searchParams.set(code ? "code" : "error", code || "access_denied");
    await route.fulfill({
      status: 302,
      headers: { location: callback.toString() },
      body: "",
    });
  });
}

async function unlockParent(page: Page, pin = PIN, where = /\/parent\/dashboard$/) {
  await page.getByLabel("Parent PIN", { exact: true }).fill(pin);
  await page.getByRole("button", { name: "Enter parent mode", exact: true }).click();
  await expect(page).toHaveURL(where);
  await expect(page.getByText("Parent mode", { exact: true })).toBeVisible();
}

async function savePin(page: Page, pin = PIN) {
  await expect(page.getByLabel("Account password", { exact: true })).toHaveCount(0);
  await page.getByLabel("New PIN", { exact: true }).fill(pin);
  await page.getByLabel("Confirm PIN", { exact: true }).fill(pin);
  await page.getByRole("button", { name: /^(Save parent PIN|Reset PIN)$/ }).click();
  await expect(page.getByLabel("Parent PIN", { exact: true })).toBeVisible();
}

test("a Google parent creates a family and verifies Google again before resetting the PIN", async ({ page, context }) => {
  test.setTimeout(90_000);
  await googleResponse(page, "google-e2e-new");
  await page.goto("/signup");
  await page.getByRole("button", { name: "Continue with Google", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Who’s learning today?" })).toBeVisible({ timeout: 45_000 });
  expect((await context.request.get("/api/parent/settings")).status()).toBe(403);

  await page.getByRole("button", { name: /Parent.*PIN protected/ }).click();
  await expect(page.getByRole("heading", { name: "Create your parent PIN." })).toBeVisible();
  await savePin(page);
  await unlockParent(page);
  // A family with no child yet starts in Family and settings.
  await expect(page.getByText("Google is connected.", { exact: false })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Change your password" })).toHaveCount(0);

  await page.getByRole("button", { name: "Add child", exact: true }).click();
  await page.getByLabel("First name or nickname").fill("Google learner");
  await page.getByLabel("Grade", { exact: true }).selectOption("3");
  await page.getByRole("button", { name: "Add child", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Google learner", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Switch profile", exact: true }).click();
  await page.getByRole("button", { name: /Google learner.*Let’s learn/ }).click();
  await expect(page).toHaveURL(/\/kid$/);
  expect((await context.request.get("/api/parent/settings")).status()).toBe(403);

  // A child session cannot reuse the Google proof from the parent's sign-in.
  await page.getByRole("button", { name: "Switch profile", exact: true }).click();
  await page.getByRole("button", { name: /Parent.*PIN protected/ }).click();
  await page.getByRole("button", { name: "Forgot PIN?", exact: true }).click();
  await page.getByRole("button", { name: "Verify with Google", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Reset your parent PIN." })).toBeVisible();
  await savePin(page, "0456");
  await unlockParent(page, "0456");
  await expect(page.getByRole("group", { name: "Children" }).getByRole("button", { name: /Google learner/ })).toBeVisible();
});

test("an existing family links Google explicitly and keeps its children on future Google sign-ins", async ({ page, context }) => {
  test.setTimeout(90_000);
  const email = "google-e2e-existing@example.com";
  for (const [endpoint, body] of [
    ["/api/auth/signup", { email, password: PASSWORD }],
    ["/api/parent/pin/setup", { password: PASSWORD, pin: PIN, confirmPin: PIN }],
    ["/api/parent/pin/verify", { pin: PIN }],
  ] as const) {
    const response = await mutate(context.request, endpoint, body);
    expect(response.ok(), await response.text()).toBeTruthy();
  }
  const created = await mutate(context.request, "/api/parent/profiles", {
    firstName: "Same learner", grade: "2", avatarKey: "owl",
  });
  expect(created.ok(), await created.text()).toBeTruthy();
  const child = await created.json();
  expect((await mutate(context.request, "/api/auth/logout")).ok()).toBeTruthy();

  // A matching email alone must never silently link an existing family.
  await googleResponse(page, "google-e2e-existing");
  await page.goto("/login");
  await page.getByRole("button", { name: "Continue with Google", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Log in with your password, then connect Google");
  expect((await context.request.get("/api/auth/session")).status()).toBe(401);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page.getByRole("button", { name: /Same learner.*Let’s learn/ })).toBeVisible();
  await page.getByRole("button", { name: /Parent.*PIN protected/ }).click();
  await unlockParent(page);
  await page.getByRole("button", { name: "Family and settings", exact: true }).click();
  await page.getByRole("button", { name: "Connect Google", exact: true }).click();
  await expect(page).toHaveURL(/\/parent\/unlock\?google=linked$/);
  await expect(page.getByText("Google is connected. Enter your parent PIN to continue.")).toBeVisible();
  expect((await context.request.get("/api/parent/settings")).status()).toBe(403);
  // The PIN leads back to the page the parent connected Google from.
  await unlockParent(page, PIN, new RegExp(`view=family&child=${child.id}$`));
  await expect(page.getByText("Google is connected.", { exact: false })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Change your password" })).toBeVisible();
  await page.getByRole("button", { name: "Log out", exact: true }).click();

  await expect(page.getByRole("button", { name: "Continue with Google", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Continue with Google", exact: true }).click();
  await expect(page.getByRole("button", { name: /Same learner.*Let’s learn/ })).toBeVisible();
  const profiles = await context.request.get("/api/profiles");
  expect((await profiles.json()).profiles.map((profile: { id: string }) => profile.id)).toEqual([child.id]);
  expect((await context.request.get("/api/parent/settings")).status()).toBe(403);
});

test("cancelling Google returns a useful message and keeps password sign-in available", async ({ page, context }) => {
  await googleResponse(page, null);
  await page.goto("/login");
  await page.getByRole("button", { name: "Continue with Google", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Google sign-in was cancelled");
  await expect(page.getByRole("button", { name: "Log in", exact: true })).toBeEnabled();
  await expect(page.getByRole("button", { name: "Continue with Google", exact: true })).toBeEnabled();
  expect((await context.request.get("/api/auth/session")).status()).toBe(401);
});

test("a background session check while signed out does not cancel Continue with Google", async ({ page }) => {
  await googleResponse(page, null);
  await page.goto("/login");
  // Hold the CSRF token so the Google start request is still in flight when the
  // window-focus session check (which returns 401 while signed out) finishes.
  await page.route("**/api/auth/csrf", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    await route.continue();
  });
  const checked = page.waitForResponse((response) =>
    response.url().endsWith("/api/auth/session") && response.status() === 401,
  );
  await page.getByRole("button", { name: "Continue with Google", exact: true }).click();
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await checked;
  // Reaching Google and coming back proves the start request was not aborted.
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Google sign-in was cancelled");
  await expect(page.getByText("Please try again.", { exact: true })).toHaveCount(0);
});
