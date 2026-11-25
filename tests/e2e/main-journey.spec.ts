import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function expectNoAxeViolations(page: Page, routeLabel: string) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    results.violations,
    `Axe violations on ${routeLabel}: ${JSON.stringify(results.violations, null, 2)}`,
  ).toEqual([]);
}

test("Main farmer journey with WCAG axe-core checks", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("sample-mode-banner")).toBeVisible();
  const hiOption = await page.locator('#ks-lang-select option[value="hi"]').textContent();
  const mrOption = await page.locator('#ks-lang-select option[value="mr"]').textContent();
  expect(hiOption).toContain("Draft translation");
  expect(mrOption).toContain("Draft translation");
  await expectNoAxeViolations(page, "/");

  // Check /schemes axe
  await page.goto("/schemes");
  await expectNoAxeViolations(page, "/schemes");

  // Navigate to /check wizard
  await page.goto("/check");
  await expect(page.getByText(/Which State or Union Territory/i)).toBeVisible();
  await expectNoAxeViolations(page, "/check");

  // Step 1: State (default MH) -> Next
  await page.getByRole("button", { name: /^Next$/i }).click();

  // Step 2: District -> select Pune -> Next
  await page.getByRole("radio", { name: /Pune/i }).click();
  await page.getByRole("button", { name: /^Next$/i }).click();

  // Step 3: Farmer type -> Field crops -> Next
  await page.getByRole("radio", { name: /Field crops/i }).click();
  await page.getByRole("button", { name: /^Next$/i }).click();

  // Step 4: Tenure -> Landowner -> Next
  await page.getByRole("radio", { name: /Landowner/i }).click();
  await page.getByRole("button", { name: /^Next$/i }).click();

  // Step 5: Land range -> Up to 1 hectare -> Next
  await page.getByRole("radio", { name: /Up to 1 hectare/i }).click();
  await page.getByRole("button", { name: /^Next$/i }).click();

  // Step 6: Crops -> Cotton -> Next
  await page.getByRole("checkbox", { name: /Cotton/i }).click();
  await page.getByRole("button", { name: /^Next$/i }).click();

  // Steps 7, 8, 9 (optional sensitive/age fields): skip via "I don't know"
  await page.getByRole("button", { name: /I don't know/i }).click();
  await page.getByRole("button", { name: /I don't know/i }).click();
  await page.getByRole("button", { name: /I don't know/i }).click();

  // Step 10: Bank account -> Yes -> Next
  await page.getByRole("radio", { name: /Yes, I have an active Aadhaar-seeded bank account/i }).click();
  await page.getByRole("button", { name: /^Next$/i }).click();

  // Step 11: Income band -> Below 1L -> See results
  await page.getByRole("radio", { name: /Below ₹1 lakh/i }).click();
  await page.getByRole("button", { name: /See results with answers so far/i }).click();

  await expect(page).toHaveURL(/\/check\/results$/);
  await expect(
    page.getByText(/Preliminary result\. The department decides final eligibility\./i),
  ).toBeVisible();
  await expectNoAxeViolations(page, "/check/results");

  // Open scheme detail directly to Documents tab from results
  await page.getByRole("link", { name: /Document checklist/i }).first().click();
  await expect(page).toHaveURL(/\/schemes\/.+\?tab=documents/);
  await expectNoAxeViolations(page, "/schemes/[slug]");

  // Toggle first document as "Have it" and verify readiness updates
  await page.getByRole("button", { name: /^Have it$/i }).first().click();
  await expect(page.getByText(/Readiness: 1 of/i)).toBeVisible();

  // Switch to Benefits tab (Benefit Calculator) and verify Estimate label
  await page.getByRole("tab", { name: /Benefits/i }).click();
  await expect(page.getByText(/Estimate — not a guarantee/i)).toBeVisible();

  // Switch to How to apply tab -> inspect leaving-site modal -> track application
  await page.getByRole("tab", { name: /How to apply/i }).click();
  await page.getByRole("button", { name: /Open official portal/i }).last().click();
  await expect(page.getByText(/You are leaving KisanSetu/i)).toBeVisible();
  await page.getByRole("button", { name: /Stay on KisanSetu/i }).click();

  // Log application -> /me
  await page.getByLabel(/Application \/ reference number/i).fill("E2E-REF-2026");
  await page.getByRole("button", { name: /I have applied — track this/i }).click();
  await expect(page).toHaveURL(/\/me$/);

  await expect(page.getByText(/E2E-REF-2026/)).toBeVisible();
  await expect(page.getByText(/Self-reported by you/i).first()).toBeVisible();
  await expectNoAxeViolations(page, "/me");

  // Open tracked application detail -> verify attachment validation & mock signed upload/confirm
  await page.getByRole("link", { name: /Open details & timeline/i }).first().click();
  await expect(page).toHaveURL(/\/me\/applications\//);
  const fileInput = page.locator('input[type="file"]');
  await fileInput.setInputFiles({
    name: "notes.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("invalid-text-file"),
  });
  await expect(page.getByText(/Upload state \(ERROR\): Only image files/i)).toBeVisible();

  await fileInput.setInputFiles({
    name: "receipt-proof.png",
    mimeType: "image/png",
    buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  });
  await expect(page.getByText(/Upload state \(CONFIRMED\)/i)).toBeVisible();
  await expect(page.getByText(/mock-uploads\.kisansetu\.local/i)).toBeVisible();
});

test("Offline eligibility wizard runs against Dexie-cached ruleset", async ({ page }) => {
  // Online: open /check so Maharashtra ruleset caches in IndexedDB (Dexie)
  await page.goto("/check");
  await expect(page.getByText(/Offline ruleset ready for Maharashtra/i)).toBeVisible();

  // Go offline in browser context
  await page.context().setOffline(true);
  await expect(page.getByText(/You are offline\./i)).toBeVisible();

  // Answer State -> Next -> jump directly to results while offline
  await page.getByRole("button", { name: /^Next$/i }).click();
  await page.getByRole("button", { name: /See results with answers so far/i }).click();

  await expect(page).toHaveURL(/\/check\/results$/);
  await expect(page.getByText(/Evaluated with ruleset .* \(offline\)/i)).toBeVisible();
  await expect(
    page.getByText(/Preliminary result\. The department decides final eligibility\./i),
  ).toBeVisible();

  await page.context().setOffline(false);
});
