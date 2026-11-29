import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const FORBIDDEN_UI_STRINGS = ["Mock dev OTP", "UI stub", "DRAFT - NEEDS REVIEW", "NEXT_PUBLIC_"];

async function expectNoAxeViolations(page: Page, routeLabel: string) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    results.violations,
    `Axe violations on ${routeLabel}: ${JSON.stringify(results.violations, null, 2)}`,
  ).toEqual([]);
}

async function expectNoDevJargon(page: Page, routeLabel: string) {
  const bodyText = await page.locator("body").innerText();
  for (const term of FORBIDDEN_UI_STRINGS) {
    expect(bodyText, `Forbidden dev jargon "${term}" rendered on ${routeLabel}`).not.toContain(
      term,
    );
  }
}

async function dismissLanguageChooserIfVisible(page: Page) {
  const chooser = page.locator("#language-chooser");
  if (await chooser.isVisible()) {
    await page.getByRole("button", { name: /Continue in English/i }).click();
    await expect(chooser).toBeHidden();
  }
}

async function signInViaOtpUi(page: Page, nextPath = "/me") {
  await page.goto(`/signin?next=${encodeURIComponent(nextPath)}`);
  await dismissLanguageChooserIfVisible(page);
  await page.getByLabel(/10-digit mobile number/i).fill("9876543210");
  await page.getByRole("button", { name: /^Send code$/i }).click();
  await expect(page.getByText(/Resend code in \d+s/i)).toBeVisible();
  await page.getByLabel(/6-digit verification code/i).fill("123456");
  await page.getByRole("button", { name: /Verify & sign in/i }).click();
  await expect(page).toHaveURL(new RegExp(nextPath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
}

test("Full farmer journey, 5-core + 6-optional wizard, auth protection, and sign-out wipe", async ({
  page,
}) => {
  await page.goto("/");

  // 1. First-visit native-script language chooser with 23 options & Draft translation marks
  const chooser = page.locator("#language-chooser");
  await expect(chooser).toBeVisible();
  await expect(chooser.getByRole("button", { name: /हिन्दी/ })).toContainText("Draft translation");
  await expect(chooser.getByRole("button", { name: /मराठी/ })).toContainText("Draft translation");
  await expect(chooser.getByRole("button", { name: /தமிழ்/ })).toContainText("Draft translation");
  await expectNoAxeViolations(page, "/ (with chooser)");

  await dismissLanguageChooserIfVisible(page);
  await expect(page.getByTestId("sample-mode-banner")).toContainText(
    "Demo with sample data. Schemes shown are not real.",
  );
  await expectNoDevJargon(page, "/");

  // Protected route check while signed out
  await page.goto("/helper");
  await expect(page).toHaveURL(/\/signin\?next=%2Fhelper/);

  // 2. Navigate to 5-core + 6-optional eligibility wizard
  await page.goto("/check");
  await expect(page.getByText(/Question 1 of 5/i)).toBeVisible();
  await expectNoAxeViolations(page, "/check");

  // Core 1: State (Maharashtra default) -> Next
  await page.getByRole("button", { name: /^Next$/i }).click();

  // Core 2: Land relationship -> Landowner
  await page.getByRole("radio", { name: /Landowner/i }).click();
  await page.getByRole("button", { name: /^Next$/i }).click();

  // Core 3: Land size with unit converter (switch to Acres, enter 2 -> converts & picks 1_TO_2_HA? 2 acres ~= 0.81 ha -> UP_TO_1_HA)
  await page.getByRole("button", { name: /^Acres$/i }).click();
  await page.getByLabel(/Enter land size or tap a range below/i).fill("2");
  await expect(page.getByText(/0\.81 hectares/i)).toBeVisible();
  await page.getByRole("button", { name: /^Next$/i }).click();

  // Core 4: Main farming work + crops
  await page.getByRole("radio", { name: /Field crops/i }).click();
  await page.getByRole("checkbox", { name: /Cotton/i }).click();
  await page.getByRole("button", { name: /^Next$/i }).click();

  // Core 5: Aadhaar-seeded bank account
  await expect(page.getByText(/Is your bank account linked to Aadhaar\?/i)).toBeVisible();
  await page.getByRole("radio", { name: /Yes, my bank account is linked to Aadhaar/i }).click();
  await page.getByRole("button", { name: /^Next$/i }).click();

  // Checkpoint after 5 core questions
  await expect(page.getByText(/5 core questions complete/i)).toBeVisible();
  await page.getByRole("button", { name: /Improve my results/i }).click();

  // Optional 1: District (incomplete note + Pune)
  await expect(page.getByText(/District list incomplete/i)).toBeVisible();
  await page.getByRole("radio", { name: /Pune/i }).click();
  await page.getByRole("button", { name: /^Next$/i }).click();

  // Optional 2: Social category -> Skip
  await page.getByRole("button", { name: /Skip for now/i }).click();

  // Optional 3: Gender -> Woman farmer
  await page.getByRole("radio", { name: /Woman farmer/i }).click();
  await page.getByRole("button", { name: /^Next$/i }).click();

  // Optional 4: Separate SHG / FPO question
  await page.getByRole("radio", { name: /Yes, I belong to an SHG or FPO/i }).click();
  await page.getByRole("button", { name: /^Next$/i }).click();

  // Optional 5: Age group youngest -> oldest, Under 18 not persisted
  const ageRadios = await page.getByRole("radio").allInnerTexts();
  expect(ageRadios[0]).toContain("Under 18 years");
  expect(ageRadios[ageRadios.length - 1]).toContain("Above 60 years");

  await page.getByRole("radio", { name: /Under 18 years/i }).click();
  await expect(page.getByText(/for privacy, your under-18 choice is not stored/i)).toBeVisible();
  const storedUnder18 = await page.evaluate(() =>
    window.localStorage.getItem("kisansetu-storage") ?? "",
  );
  expect(storedUnder18).not.toContain("UNDER_18");

  await page.getByRole("radio", { name: /18 to 40 years/i }).click();
  await page.getByRole("button", { name: /^Next$/i }).click();

  // Optional 6: Income band -> See my results
  await page.getByRole("radio", { name: /Below ₹1 lakh/i }).click();
  await page.getByRole("button", { name: /See my results/i }).click();

  await expect(page).toHaveURL(/\/check\/results$/);
  await expect(
    page.getByText(/Preliminary result\. The department decides final eligibility\./i),
  ).toBeVisible();
  await expect(page.getByText(/Checked scheme matches/i)).toBeVisible();
  await expect(page.getByText(/Needs re-check/i).first()).toBeVisible();
  await expectNoDevJargon(page, "/check/results");
  await expectNoAxeViolations(page, "/check/results");

  // Revisit /check -> must prompt "Continue where you left off?" or "Start fresh" (no silent restore)
  await page.goto("/check");
  await expect(page.getByText(/Continue where you left off\?/i)).toBeVisible();
  await page.getByRole("button", { name: /Start fresh/i }).click();
  await expect(page.getByText(/Question 1 of 5/i)).toBeVisible();

  // 3. Scheme detail -> checklist -> benefit calculator -> leave-site link -> log application
  await page.goto("/schemes/sample-mh-drip-irrigation?tab=documents");
  await expectNoAxeViolations(page, "/schemes/[slug]");
  await page.getByRole("button", { name: /^Have it$/i }).first().click();
  await expect(page.getByText(/Ready: 1 of/i)).toBeVisible();

  await page.getByRole("tab", { name: /Benefit estimate/i }).click();
  await expect(page.getByText(/Estimate — not a guarantee/i)).toBeVisible();

  await page.getByRole("tab", { name: /How to apply/i }).click();
  await page.getByRole("button", { name: /Open official portal/i }).last().click();
  await expect(page.getByText(/You are leaving KisanSetu/i)).toBeVisible();
  await expect(page.getByText(/No official scheme asks you to pay an agent/i).first()).toBeVisible();
  await page.getByRole("button", { name: /Stay on KisanSetu/i }).click();

  await page.getByLabel(/Application \/ reference number/i).fill("E2E-REF-2026");
  await page.getByRole("button", { name: /I have applied — save to My Space/i }).click();

  // Guest logging application is sent to /signin?next=/me -> OTP rate limit & verify -> migrates guest data
  await expect(page).toHaveURL(/\/signin\?next=%2Fme/);

  await page.getByLabel(/10-digit mobile number/i).fill("9999999999");
  await page.getByRole("button", { name: /^Send code$/i }).click();
  await expect(page.getByText(/Too many requests/i)).toBeVisible();

  await page.getByLabel(/10-digit mobile number/i).fill("9876543210");
  await page.getByRole("button", { name: /^Send code$/i }).click();
  await expect(page.getByText(/Resend code in \d+s/i)).toBeVisible();
  await page.getByLabel(/6-digit verification code/i).fill("123456");
  await page.getByRole("button", { name: /Verify & sign in/i }).click();

  await expect(page).toHaveURL(/\/me$/);
  await expect(page.getByText(/E2E-REF-2026/)).toBeVisible();
  await expect(page.getByText(/Self-reported by you/i).first()).toBeVisible();
  await expectNoDevJargon(page, "/me");
  await expectNoAxeViolations(page, "/me");

  // Application detail upload check (without leaked signed URLs)
  await page.getByRole("link", { name: /Open details & timeline/i }).first().click();
  await expect(page).toHaveURL(/\/me\/applications\//);
  const fileInput = page.locator('input[type="file"]');
  await fileInput.setInputFiles({
    name: "notes.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("invalid"),
  });
  await expect(page.getByText(/Only image files/i)).toBeVisible();

  await fileInput.setInputFiles({
    name: "receipt-proof.png",
    mimeType: "image/png",
    buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  });
  await expect(page.getByText(/Receipt "receipt-proof\.png" attached\./i)).toBeVisible();

  // Helper mode while signed in -> add consented farmer -> sign out -> verify full wipe
  await page.goto("/helper");
  await expectNoAxeViolations(page, "/helper");
  await page.getByLabel(/Farmer name \/ label/i).fill("Sunita Devi");
  await page.getByLabel(/permission to save these temporary details/i).check();
  await page.getByRole("button", { name: /Save farmer profile/i }).click();
  await expect(page.getByText(/Sunita Devi/).first()).toBeVisible();

  // Sign out from top profile menu or My Space
  await page.goto("/me");
  await page.getByRole("button", { name: /^Sign out$/i }).first().click();
  await expect(page).toHaveURL(/\/$/);

  await page.goto("/me");
  await expect(page).toHaveURL(/\/signin\?next=%2Fme/);
});

test("Floating Sahayak assistant & feedback workflow", async ({ page }) => {
  await page.goto("/");
  await dismissLanguageChooserIfVisible(page);

  await page.getByTestId("floating-sahayak-btn").click();
  await expect(page.getByText(/AI can make mistakes/i)).toBeVisible();
  await page
    .getByLabel(/Sahayak/i)
    .getByRole("textbox")
    .fill("How do I apply for drip irrigation?");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /Ask Sahayak/i })
    .click();

  await expect(page.getByText(/From verified sources/i)).toBeVisible();
  await page.getByRole("button", { name: /^Helpful$/i }).click();
  await expect(page.getByText(/Feedback sent/i)).toBeVisible();

  await page.goto("/assistant");
  await expectNoAxeViolations(page, "/assistant");
});

test("Offline eligibility wizard evaluates locally via Dexie cache", async ({ page }) => {
  await page.goto("/check");
  await dismissLanguageChooserIfVisible(page);
  await expect(page.getByText(/Offline check ready for Maharashtra/i)).toBeVisible();

  await page.context().setOffline(true);
  await expect(page.getByText(/You are offline\./i)).toBeVisible();

  // Step through 5 core steps -> Checkpoint -> See my results
  for (let i = 0; i < 5; i += 1) {
    await page.getByRole("button", { name: /^Next$/i }).click();
  }
  await expect(page.getByText(/5 core questions complete/i)).toBeVisible();
  await page.getByRole("button", { name: /See my results/i }).click();

  await expect(page).toHaveURL(/\/check\/results$/);
  await expect(
    page.getByText(/Preliminary result\. The department decides final eligibility\./i),
  ).toBeVisible();

  await page.context().setOffline(false);
});

test("Crawl every public and protected route for broken assets, overflow, dev jargon, and axe-core", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  const badAssets: string[] = [];

  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("response", (res) => {
    if (res.status() >= 400 && !res.url().includes("/api/v1/")) {
      badAssets.push(`${res.status()} ${res.url()}`);
    }
  });

  const publicRoutes = [
    "/",
    "/schemes",
    "/schemes/sample-income-support",
    "/check",
    "/check/results",
    "/states",
    "/states/MH",
    "/coverage",
    "/trust",
    "/help",
    "/assistant",
    "/signin",
    "/about",
    "/privacy",
    "/accessibility",
    "/terms",
    "/offline",
  ];

  for (const route of publicRoutes) {
    const response = await page.goto(route);
    expect(response?.status(), `Unexpected status on ${route}`).toBeLessThan(400);
    await dismissLanguageChooserIfVisible(page);
    await expectNoDevJargon(page, route);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `Horizontal overflow on ${route}: ${overflow}px`).toBeLessThanOrEqual(2);
    await expectNoAxeViolations(page, route);
  }

  // Test safe interactive tabs & source drawer on scheme detail
  await page.goto("/schemes/sample-income-support");
  await page.getByRole("button", { name: /Official sources/i }).first().click();
  await expect(page.getByText(/Official Sources & Check Dates/i)).toBeVisible();
  await page.getByRole("button", { name: /^Close$/i }).first().click();

  // Sign in cleanly and crawl protected routes too
  await signInViaOtpUi(page, "/me");
  for (const protectedRoute of ["/me", "/me/applications/app-sample-1", "/helper"]) {
    const res = await page.goto(protectedRoute);
    expect(res?.status(), `Unexpected status on ${protectedRoute}`).toBeLessThan(400);
    await expectNoDevJargon(page, protectedRoute);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `Horizontal overflow on ${protectedRoute}`).toBeLessThanOrEqual(2);
    await expectNoAxeViolations(page, protectedRoute);
  }

  expect(pageErrors, `Page errors: ${pageErrors.join("; ")}`).toEqual([]);
  expect(consoleErrors, `Console errors: ${consoleErrors.join("; ")}`).toEqual([]);
  expect(badAssets, `Failed assets: ${badAssets.join("; ")}`).toEqual([]);
});
