import { test, expect, type Page } from "@playwright/test";
import path from "node:path";
import { createFamily, mutate, PASSWORD, PIN, ORIGIN, csrf } from "./helpers";

async function enterParent(page: Page, pin = PIN) {
  await page.getByRole("button", { name: /Parent.*PIN protected/ }).click();
  await page.getByLabel("Parent PIN", { exact: true }).fill(pin);
  await page
    .getByRole("button", { name: "Enter parent mode", exact: true })
    .click();
  await expect(page).toHaveURL(/\/parent\/dashboard$/);
  await expect(page.getByText("Parent mode", { exact: true })).toBeVisible();
}

async function addChild(
  page: Page,
  name: string,
  grade: string,
  avatar: string,
) {
  await page
    .getByRole("button", { name: "Family and settings", exact: true })
    .click();
  await page.getByRole("button", { name: "Add child", exact: true }).click();
  await page.getByLabel("First name or nickname").fill(name);
  await page.getByLabel("Grade", { exact: true }).selectOption(grade);
  await page.getByRole("radio", { name: avatar, exact: true }).click();
  await page.getByRole("button", { name: "Add child", exact: true }).click();
  await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
}

test("parent signs up, sets a PIN, adds two children, and explores real learning dashboard", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const email = `journey-${Date.now()}@example.com`;
  await page.goto("/signup");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page
    .getByRole("button", { name: "Create account", exact: true })
    .click();
  // This is the first page the suite opens. Right after a cold start the dev server can take
  // longer than the usual wait to compile it, which made this test fail now and then.
  await expect(
    page.getByRole("heading", { name: "Who’s learning today?" }),
  ).toBeVisible({ timeout: 45_000 });
  await expect(
    page.getByText("Tap Parent to add your child.", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Parent.*PIN protected/ }).click();
  await page.getByLabel("Account password", { exact: true }).fill("incorrect");
  await page.getByLabel("New PIN", { exact: true }).fill(PIN);
  await page.getByLabel("Confirm PIN", { exact: true }).fill(PIN);
  await page
    .getByRole("button", { name: "Save parent PIN", exact: true })
    .click();
  await expect(page.locator("form").getByRole("alert")).toContainText(
    "account password is incorrect",
  );
  await page.getByLabel("Account password", { exact: true }).fill(PASSWORD);
  await page
    .getByRole("button", { name: "Save parent PIN", exact: true })
    .click();
  await expect(page.getByLabel("Parent PIN", { exact: true })).toBeVisible();
  await page.getByLabel("Parent PIN", { exact: true }).fill(PIN);
  await page
    .getByRole("button", { name: "Enter parent mode", exact: true })
    .click();
  await expect(page.getByText("Parent mode", { exact: true })).toBeVisible();
  await addChild(page, "Alex", "3", "Fox");
  // Profiles reach high school.
  await addChild(page, "Maya", "11", "Owl");
  // The skill map is the first page of the portal. Each child has a button in the side panel.
  await page.getByRole("button", { name: "Skill map", exact: true }).click();
  const children = page.getByRole("group", { name: "Children" });
  await expect(children.getByRole("button")).toHaveCount(2);
  await children.getByRole("button", { name: /Alex/ }).click();
  await expect(children.getByRole("button", { name: /Alex/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(
    page.getByRole("heading", { name: "One dot for every skill.", level: 1 }),
  ).toBeVisible();
  // Nothing has been uploaded, so every dot is still waiting and nothing is called a strength or a gap.
  const picture = page.getByLabel("Skill picture");
  await expect(picture.locator("dd").first()).toHaveText("0");
  await expect(picture.locator("dd").nth(1)).toHaveText("0");
  const total = Number(await picture.locator("dd").nth(2).innerText());
  expect(total).toBeGreaterThan(100);
  await expect(page.locator(".skill-dots .skill-dot")).toHaveCount(total);
  await expect(page.locator(".skill-dots .skill-dot-unseen")).toHaveCount(
    total,
  );
  await expect(
    page.getByRole("heading", { name: "Nothing has shown up yet." }),
  ).toBeVisible();
  await expect(
    page
      .getByLabel("Skill status legend")
      .getByText("Not seen yet", { exact: true }),
  ).toBeVisible();
  // Tapping an area lists what is in it without calling anything a gap.
  const fractions = page.getByRole("button", { name: /^Fractions/ });
  await fractions.click();
  await expect(fractions).toHaveAttribute("aria-pressed", "true");
  const panel = page.locator(".skill-map-panel");
  await expect(
    panel.getByRole("heading", { name: "Fractions", exact: true }),
  ).toBeVisible();
  await expect(panel.getByText("0 of 10 seen", { exact: false })).toBeVisible();
  await expect(panel.locator(".skill-rest li")).toHaveCount(10);
  await expect(page.locator(".skill-card")).toHaveCount(0);
  // The Work page carries the counts that used to sit under Analytics.
  await page.getByRole("button", { name: "Work", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Alex’s work.", level: 1 }),
  ).toBeVisible();
  for (const label of ["Questions read", "Correct answers", "Not graded yet"])
    await expect(page.getByText(label, { exact: true })).toBeVisible();
  await expect(page.locator(".portal-stat dd")).toHaveText(["0", "0", "0"]);
  // The other child has her own pages.
  await children.getByRole("button", { name: /Maya/ }).click();
  await expect(
    page.getByRole("heading", { name: "Maya’s work.", level: 1 }),
  ).toBeVisible();
  await expect(page.getByText("Maya · Grade 11", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Games", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Maya’s games.", level: 1 }),
  ).toBeVisible();
  await expect(page.getByText("No games played yet.")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page
    .getByRole("button", { name: "Switch profile", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Who’s learning today?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Alex.*Let’s learn/ }).click();
  await expect(page).toHaveURL(/\/kid$/);
  await expect(page.getByRole("link", { name: /Upload work/ })).toBeVisible();
  await expect(page.getByText("Parent mode", { exact: true })).toHaveCount(0);
  expect((await page.request.get("/api/parent/settings")).status()).toBe(403);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
});

test("the top bar stays in the same place when a parent comes in", async ({
  page,
  context,
}) => {
  await createFamily(context);
  const frame = async () => ({
    logo: await page.getByRole("link", { name: "Sidekick home" }).boundingBox(),
    switcher: await page
      .getByRole("button", { name: "Switch profile", exact: true })
      .boundingBox(),
  });
  await page.goto("/kid");
  await expect(page.getByRole("heading", { name: "Hey, Alex!" })).toBeVisible();
  const child = await frame();
  const childPanel = await page.locator(".kid-welcome").boundingBox();
  await mutate(context.request, "/api/session/picker");
  await page.goto("/profiles");
  await enterParent(page);
  await expect(page.locator(".skill-map")).toBeVisible();
  // The logo and Switch profile sit exactly where the child has them.
  const parent = await frame();
  expect(parent.logo).toEqual(child.logo);
  expect(parent.switcher).toEqual(child.switcher);
  // The parent's panel starts where the child's first panel does, and carries no second logo or switch.
  const panel = page.locator(".portal-side");
  const box = await panel.boundingBox();
  expect(box!.x).toBe(childPanel!.x);
  expect(box!.y).toBe(childPanel!.y);
  await expect(
    panel.getByRole("button", { name: "Switch profile" }),
  ).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Sidekick home" })).toHaveCount(
    1,
  );
  await expect(page.getByText("Parent mode", { exact: true })).toHaveCount(1);
  await expect(
    page.getByRole("button", { name: "Switch profile", exact: true }),
  ).toHaveCount(1);
});

test("kid parent URLs go to PIN gate before loading parent data; siblings and foreign IDs are refused", async ({
  page,
  context,
  browser,
}) => {
  const family = await createFamily(context);
  expect(
    (
      await mutate(context.request, "/api/parent/pin/verify", { pin: PIN })
    ).ok(),
  ).toBeTruthy();
  const response = await mutate(context.request, "/api/parent/profiles", {
    firstName: "Maya",
    grade: "1",
    avatarKey: "owl",
  });
  const sibling = await response.json();
  await mutate(context.request, "/api/session/kid", {
    profileId: family.kid.id,
  });
  const parentDataRequests: string[] = [];
  page.on("request", (request) => {
    if (/\/api\/parent\/(dashboard|settings|profiles)/.test(request.url()))
      parentDataRequests.push(request.url());
  });
  await page.goto("/parent/dashboard");
  await expect(page).toHaveURL(/\/parent\/unlock$/);
  await expect(page.getByLabel("Parent PIN", { exact: true })).toBeVisible();
  expect(parentDataRequests).toEqual([]);
  expect(
    (await context.request.get(`/api/kid/profile/${sibling.id}`)).status(),
  ).toBe(403);
  const foreign = await browser.newContext({ baseURL: ORIGIN });
  try {
    await createFamily(foreign);
    expect(
      (
        await mutate(foreign.request, "/api/session/kid", {
          profileId: family.kid.id,
        })
      ).status(),
    ).toBe(404);
    await mutate(foreign.request, "/api/parent/pin/verify", { pin: PIN });
    expect(
      (
        await foreign.request.get(`/api/parent/dashboard/${family.kid.id}`)
      ).status(),
    ).toBe(404);
  } finally {
    await foreign.close();
  }
});

test("refresh, back navigation, and shared tabs clear parent access", async ({
  page,
  context,
}) => {
  await createFamily(context);
  await mutate(context.request, "/api/session/picker");
  await page.goto("/profiles");
  await enterParent(page);
  await page.reload();
  await expect(page).toHaveURL(/\/parent\/unlock$/);
  expect((await context.request.get("/api/parent/profiles")).status()).toBe(
    403,
  );
  await page.getByLabel("Parent PIN", { exact: true }).fill(PIN);
  await page
    .getByRole("button", { name: "Enter parent mode", exact: true })
    .click();
  await expect(page.getByText("Parent mode", { exact: true })).toBeVisible();
  const second = await context.newPage();
  await second.goto("/profiles");
  await expect(page.getByText("Parent mode", { exact: true })).toHaveCount(0);
  expect((await context.request.get("/api/parent/profiles")).status()).toBe(
    403,
  );
  await second.goto("/profiles");
  await expect(
    second.getByRole("heading", { name: "Who’s learning today?" }),
  ).toBeVisible();
  await second.getByRole("button", { name: /Alex.*Let’s learn/ }).click();
  await expect(second).toHaveURL(/\/kid$/);
  await page.goBack();
  await expect(page.getByText("Parent mode", { exact: true })).toHaveCount(0);
  expect((await context.request.get("/api/parent/settings")).status()).toBe(
    403,
  );
  await second.close();
});

test("PIN lockout can be recovered through account-password reset; password change rotates login", async ({
  page,
  context,
}) => {
  const family = await createFamily(context);
  await page.goto("/parent/unlock");
  for (let attempt = 0; attempt < 5; attempt++) {
    await page.getByLabel("Parent PIN", { exact: true }).fill("9999");
    const verification = page.waitForResponse(
      (response) =>
        response.url().endsWith("/api/parent/pin/verify") &&
        response.request().method() === "POST",
    );
    await page
      .getByRole("button", { name: "Enter parent mode", exact: true })
      .click();
    expect((await verification).status()).toBe(attempt === 4 ? 429 : 401);
    await expect(page.locator("form").getByRole("alert")).toContainText(
      attempt === 4 ? "five minutes" : "PIN is incorrect",
    );
  }
  await page.getByRole("button", { name: "Forgot PIN?", exact: true }).click();
  await page.getByLabel("Account password", { exact: true }).fill(PASSWORD);
  await page.getByLabel("New PIN", { exact: true }).fill("0007");
  await page.getByLabel("Confirm PIN", { exact: true }).fill("0007");
  await page.getByRole("button", { name: "Reset PIN", exact: true }).click();
  await page.getByLabel("Parent PIN", { exact: true }).fill("0007");
  await page
    .getByRole("button", { name: "Enter parent mode", exact: true })
    .click();
  await expect(page.getByText("Parent mode", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Family and settings", exact: true })
    .click();
  await page.getByLabel("Current password", { exact: true }).fill(PASSWORD);
  await page
    .getByLabel("New password", { exact: true })
    .fill("new local password");
  await page
    .getByRole("button", { name: "Change password", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Who’s learning today?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Log out", exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel("Email", { exact: true }).fill(family.email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page.locator("form").getByRole("alert")).toHaveText(
    "Email or password is incorrect.",
  );
  await page.getByLabel("Password", { exact: true }).fill("new local password");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Who’s learning today?" }),
  ).toBeVisible();
});

test("CSRF is required for authentication and multipart extraction", async ({
  context,
}) => {
  const headers = { Origin: ORIGIN };
  expect(
    (
      await context.request.post("/api/auth/login", {
        headers,
        data: { email: "no@example.com", password: PASSWORD },
      })
    ).status(),
  ).toBe(403);
  await createFamily(context);
  const token = await csrf(context.request);
  expect(
    (
      await context.request.post("/api/session/picker", {
        headers: { "X-CSRF-Token": token, Origin: "https://attacker.example" },
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await context.request.post("/api/extract", {
        headers,
        multipart: {
          file: {
            name: "fake.png",
            mimeType: "image/png",
            buffer: Buffer.from("fake"),
          },
        },
      })
    ).status(),
  ).toBe(403);
});

test("profile management enforces six children, edits names, and confirms deletion", async ({
  page,
  context,
}) => {
  const family = await createFamily(context);
  await mutate(context.request, "/api/parent/pin/verify", { pin: PIN });
  for (let i = 0; i < 5; i++) {
    const response = await mutate(context.request, "/api/parent/profiles", {
      firstName: `Learner ${i + 1}`,
      grade: "2",
      avatarKey: "bear",
    });
    expect(response.status()).toBe(201);
  }
  expect(
    (
      await mutate(context.request, "/api/parent/profiles", {
        firstName: "Seventh",
        grade: "2",
        avatarKey: "bear",
      })
    ).status(),
  ).toBe(409);
  await mutate(context.request, "/api/session/picker");
  await page.goto("/profiles");
  await enterParent(page);
  await page
    .getByRole("button", { name: "Family and settings", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Add child", exact: true }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Edit Alex", exact: true }).click();
  await page.getByLabel("First name or nickname").fill("Al");
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Al", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Delete Al", exact: true }).click();
  await expect(page.getByRole("alertdialog")).toContainText(
    "Delete Al’s profile?",
  );
  await page
    .getByRole("button", { name: "Confirm delete", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Al", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Add child", exact: true }),
  ).toBeEnabled();
  const profiles = (await context.request.get("/api/parent/profiles")).json();
  expect(
    (await profiles).profiles.some(
      (p: { id: string }) => p.id === family.kid.id,
    ),
  ).toBeFalsy();
});

// Another Sidekick tab follows when this one opens parent mode. It used to lock parent mode again on
// the way, which threw the parent back to the profiles a moment after a correct PIN.
for (const [where, address] of [["the PIN screen", "/parent/unlock"], ["the profiles", "/profiles"]])
  for (const update of [false, true])
    test(`the PIN opens parent mode and it stays open with another tab on ${where}${update ? ", even after an update" : ""}`, async ({
      page,
      context,
    }) => {
      await createFamily(context);
      await mutate(context.request, "/api/session/picker");
      const other = await context.newPage();
      if (update)
        // A tab from before an update can't use the new page's data, so Next.js loads the whole page instead.
        await other.route("**/parent/dashboard*", (route) =>
          route.request().headers().rsc
            ? route.fulfill({ status: 200, contentType: "text/html", body: "<p>newer</p>" })
            : route.continue(),
        );
      await other.goto(address);
      await expect(
        where === "the profiles"
          ? other.getByRole("heading", { name: "Who’s learning today?" })
          : other.getByLabel("Parent PIN", { exact: true }),
      ).toBeVisible();
      await page.goto("/profiles");
      let locked = 0;
      context.on("request", (request) => {
        if (request.url().endsWith("/api/session/picker")) locked += 1;
      });
      await enterParent(page);
      await expect(other).toHaveURL(/\/parent\/dashboard$/);
      await expect(other.getByText("Parent mode", { exact: true })).toBeVisible();
      await page.waitForTimeout(1500);
      expect(locked).toBe(0);
      await expect(page).toHaveURL(/\/parent\/dashboard$/);
      await expect(page.getByText("Parent mode", { exact: true })).toBeVisible();
      expect((await context.request.get("/api/parent/profiles")).status()).toBe(200);
      // Refreshing still asks for the PIN again, in the tab that followed too.
      await other.reload();
      await expect(other).toHaveURL(/\/parent\/unlock$/);
      expect((await context.request.get("/api/parent/profiles")).status()).toBe(403);
      await other.close();
    });

test("switching children in another tab clears the old photo and delayed results", async ({
  page,
  context,
}) => {
  const family = await createFamily(context);
  await mutate(context.request, "/api/parent/pin/verify", { pin: PIN });
  await mutate(context.request, "/api/parent/profiles", {
    firstName: "Maya",
    grade: "1",
    avatarKey: "owl",
  });
  await mutate(context.request, "/api/session/kid", {
    profileId: family.kid.id,
  });
  await page.goto("/kid/homework");
  const other = await context.newPage();
  await other.goto("/kid");
  await expect(
    other.getByRole("heading", { name: "Hey, Alex!", exact: true }),
  ).toBeVisible();
  let ready!: () => void;
  let release!: () => void;
  let finished!: () => void;
  const responseReady = new Promise<void>((resolve) => {
    ready = resolve;
  });
  const responseFinished = new Promise<void>((resolve) => {
    finished = resolve;
  });
  await page.route("**/api/extract", async (route) => {
    const response = await route.fetch();
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    ready();
    await held;
    await route.fulfill({ response }).catch(() => {});
    finished();
  });
  await page.getByLabel("Choose work image", { exact: true }).setInputFiles(
    path.join(process.cwd(), "fixtures/pages/math-worksheet.png"),
  );
  await page.getByRole("button", { name: "Read my work", exact: true }).click();
  await responseReady;
  await expect(
    page.getByRole("heading", { name: "Reading your work…" }),
  ).toBeVisible();
  await other
    .getByRole("button", { name: "Switch profile", exact: true })
    .click();
  await expect(
    other.getByRole("heading", { name: "Who’s learning today?" }),
  ).toBeVisible();
  await other.getByRole("button", { name: /Maya.*Let’s learn/ }).click();
  await expect(
    other.getByRole("heading", { name: "Hey, Maya!", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Hey, Maya!", exact: true }),
  ).toBeVisible();
  release();
  await responseFinished;
  await expect(
    page.getByRole("heading", { name: "Nice work, Alex." }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("img", { name: "Preview of your selected work" }),
  ).toHaveCount(0);
  await other.close();
});
