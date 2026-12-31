import { test, expect, type APIRequestContext, type Page } from "@playwright/test";

const ORIGIN = "http://localhost:3001";
const PASSWORD = "a-long-parent-password";
const PIN = "0042";
const fixtureHeaders = { "X-Sidekick-Email-Test": "synthetic-email-fixture" };

async function mutate(request: APIRequestContext, path: string, body?: unknown) {
  const csrf = await request.get("/api/auth/csrf");
  return request.post(path, { data: body, headers: { Origin: ORIGIN, "X-CSRF-Token": (await csrf.json()).csrfToken, ...fixtureHeaders } });
}

async function emailLink(request: APIRequestContext, email: string) {
  const response = await request.get("/api/test/email", { params: { email }, headers: fixtureHeaders });
  expect(response.ok()).toBeTruthy();
  const message = await response.json();
  const link = (message.body as string).split("\n").find((line) => line.startsWith(ORIGIN));
  expect(link).toBeTruthy();
  return link!;
}

async function signup(page: Page, email: string) {
  await page.goto("/signup");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await expect(page).toHaveURL(/\/verify-email$/);
  await expect(page.getByText(email, { exact: false })).toBeVisible();
}

async function confirm(page: Page, request: APIRequestContext, email: string) {
  const link = await emailLink(request, email);
  await page.goto(link);
  await page.getByRole("button", { name: "Verify email", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Your email is verified." })).toBeVisible();
  return link;
}

test("email ownership gates family setup and verification links are single-use", async ({ page, context }) => {
  const email = "email-owner@example.com";
  await signup(page, email);
  expect((await context.request.get("/api/profiles")).status()).toBe(403);
  expect((await mutate(context.request, "/api/parent/pin/setup", { password:PASSWORD, pin:PIN, confirmPin:PIN })).status()).toBe(403);
  await page.goto("/profiles");
  await expect(page).toHaveURL(/\/verify-email$/);
  const link = await confirm(page, context.request, email);
  expect(page.url()).not.toContain("#token=");
  await page.getByRole("link", { name: "Continue", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Who’s learning today?" })).toBeVisible();
  expect((await mutate(context.request, "/api/parent/pin/setup", { password:PASSWORD, pin:PIN, confirmPin:PIN })).ok()).toBeTruthy();
  expect((await mutate(context.request, "/api/parent/pin/verify", { pin:PIN })).ok()).toBeTruthy();
  const child = await mutate(context.request, "/api/parent/profiles", { firstName:"Email learner", grade:"3", avatarKey:"owl" });
  expect(child.ok()).toBeTruthy();
  expect((await mutate(context.request, "/api/session/kid", { profileId:(await child.json()).id })).ok()).toBeTruthy();
  const status = await context.request.get("/api/auth/email/status");
  expect(status.status()).toBe(403);
  expect(await status.text()).not.toContain(email);
  await page.goto(link);
  await page.getByRole("button", { name: "Verify email", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("too old or was already used");
});

test("password recovery revokes sessions, verifies ownership, and preserves the parent PIN", async ({ page, context, playwright }) => {
  const email = "email-reset@example.com";
  await signup(page, email);
  await confirm(page, context.request, email);
  expect((await mutate(context.request, "/api/parent/pin/setup", { password:PASSWORD, pin:PIN, confirmPin:PIN })).ok()).toBeTruthy();
  const state = await context.storageState();
  const oldSession = await playwright.request.newContext({ baseURL:ORIGIN, storageState:state });
  await page.goto("/forgot-password");
  await page.getByLabel("Account email", { exact: true }).fill(email);
  await page.getByRole("button", { name:"Send reset link", exact:true }).click();
  await expect(page.getByRole("main").getByRole("status")).toContainText("reset link is on its way");
  const link = await emailLink(context.request, email);
  await page.goto(link);
  await page.getByLabel("New password", { exact:true }).fill("a-new-parent-password");
  await page.getByLabel("Confirm new password", { exact:true }).fill("a-new-parent-password");
  await page.getByRole("button", { name:"Save password", exact:true }).click();
  await expect(page.getByRole("heading", { name:"Your password is saved." })).toBeVisible();
  expect((await oldSession.get("/api/auth/session")).status()).toBe(401);
  await oldSession.dispose();
  await page.getByRole("link", { name:"Back to login", exact:true }).click();
  await page.getByLabel("Email", { exact:true }).fill(email);
  await page.getByLabel("Password", { exact:true }).fill("a-new-parent-password");
  await page.getByRole("button", { name:"Log in", exact:true }).click();
  await expect(page.getByRole("heading", { name:"Who’s learning today?" })).toBeVisible();
  await page.getByRole("button", { name:/Parent.*PIN protected/ }).click();
  await page.getByLabel("Parent PIN", { exact:true }).fill(PIN);
  await page.getByRole("button", { name:"Enter parent mode", exact:true }).click();
  await expect(page.getByText("Parent mode", { exact:true })).toBeVisible();
});

test("expired verification and malformed reset links show a recovery action", async ({ page, context }) => {
  const email = "email-expired@example.com";
  await signup(page, email);
  const link = await emailLink(context.request, email);
  expect((await mutate(context.request, "/api/test/clock")).ok()).toBeTruthy();
  await page.goto(link);
  await page.getByRole("button", { name:"Verify email", exact:true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("too old or was already used");
  await page.goto("/reset-password");
  await expect(page.getByRole("link", { name:"request a new link", exact:true })).toBeVisible();
});
