// tests/myinfo.spec.ts
import { expect, test, type Locator, type Page } from "@playwright/test";
import { badBirthdays, badPhones } from "../data/myinfo.data";

/* ---------- helpers ---------- */

async function login(page: Page) {
  await page.goto(
    "https://opensource-demo.orangehrmlive.com/web/index.php/auth/login",
    { waitUntil: "domcontentloaded" }
  );
  await page.getByPlaceholder("Username").fill("Admin");
  await page.getByPlaceholder("Password").fill("admin123");
  await page.getByRole("button", { name: /^Login$/i }).click();
  await expect(page).toHaveURL(/dashboard/i);
}

/** Open “My Info” from the left menu. Do **not** wait for a specific URL – wait for UI. */
async function openMyInfo(page: Page) {
  const menuMyInfo =
    page.getByRole("link", { name: /^My Info$/i }) ||
    page.locator('a.oxd-main-menu-item[href*="/pim/viewMyDetails"]');

  await Promise.all([
    page.waitForLoadState("domcontentloaded"),
    menuMyInfo.click(),
  ]);

  // The header strip with tabs must be visible
  await expect(page.locator(".orangehrm-edit-employee-navigation")).toBeVisible(
    { timeout: 10000 }
  );
}

/** Clicks a top tab by its visible text and waits for the h6 title to show. */
async function openTabByText(page: Page, tabText: string) {
  await page
    .getByRole("link", { name: new RegExp(`^${tabText}$`, "i") })
    .click();

  // Title inside content changes to the same text
  await expect(
    page.getByRole("heading", {
      level: 6,
      name: new RegExp(`^${tabText}$`, "i"),
    })
  ).toBeVisible({ timeout: 10000 });
}

/** Returns the content section having a given h6 title. */
function sectionByTitle(page: Page, title: RegExp): Locator {
  return page
    .locator("div.orangehrm-edit-employee-content")
    .filter({ has: page.getByRole("heading", { level: 6, name: title }) });
}

/** Find an <input> that sits in the same .oxd-input-group as a <label> with given text. */
function inputByLabel(scope: Locator, labelText: string): Locator {
  // This matches your HTML exactly:
  // <div class="oxd-input-group ...">
  //   <div class="oxd-input-group__label-wrapper"><label>Mobile</label></div>
  //   <div><input class="oxd-input ..."></div>
  // </div>
  return scope
    .locator(`div.oxd-input-group:has(label:has-text("${labelText}")) input`)
    .first();
}

/** Wait for either an error shown inside the scope, or a global success toast. */
async function waitOutcome(
  page: Page,
  scope: Locator,
  timeoutMs = 8000
): Promise<"error" | "success"> {
  const anyError = scope.locator(
    [
      ".oxd-input--error",
      ".oxd-text--error",
      ".oxd-input-field-error-message",
      ":text-matches('Invalid|Incorrect|Required|Future|Should not exceed|characters', 'i')",
    ].join(",")
  );

  const successToast = page.locator(
    ".oxd-toast--success, :text-matches('Success|Successfully (Saved|Updated)', 'i')"
  );

  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await successToast.isVisible().catch(() => false)) return "success";
    if (await anyError.isVisible().catch(() => false)) return "error";
    await page.waitForTimeout(150);
  }
  throw new Error("Nei klaidos, nei Success – patikrink lokatorius/timeout.");
}

/* ---------- tests ---------- */

test.describe("MY INFO – invalid data", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await openMyInfo(page);
  });

  // ===== PHONE (Contact Details) =====
  for (const t of badPhones) {
    test(`MYINFO_PHONE_NEG: ${t.note}`, async ({ page }) => {
      await openTabByText(page, "Contact Details");

      const contactSec = sectionByTitle(page, /Contact Details/i);
      await expect(contactSec).toBeVisible({ timeout: 10000 });

      // Make sure the Telephone sub-section is rendered
      await expect(
        contactSec.getByRole("heading", { level: 6, name: /Telephone/i })
      ).toBeVisible({ timeout: 10000 });

      const mobile = inputByLabel(contactSec, "Mobile");
      await expect(mobile).toBeVisible({ timeout: 10000 });
      await mobile.scrollIntoViewIfNeeded();

      await mobile.fill("");
      await mobile.fill(t.phone);

      // blur to trigger validation
      await page.locator("body").click({ position: { x: 2, y: 2 } });
      await page.waitForTimeout(120);

      // Save inside this form only
      await contactSec
        .locator("form .oxd-form-actions")
        .getByRole("button", { name: /Save/i })
        .click();

      const outcome = await waitOutcome(page, contactSec);
      expect(outcome).toBe("error");
    });
  }

  // ===== DOB (Personal Details) =====
  for (const t of badBirthdays) {
    test(`MYINFO_DOB_NEG: ${t.note}`, async ({ page }) => {
      await openTabByText(page, "Personal Details");

      const personalSec = sectionByTitle(page, /Personal Details/i);
      await expect(personalSec).toBeVisible({ timeout: 10000 });

      const dob = inputByLabel(personalSec, "Date of Birth");
      await expect(dob).toBeVisible({ timeout: 10000 });
      await dob.scrollIntoViewIfNeeded();

      await dob.fill("");
      await dob.fill(t.dob);

      // blur to trigger validation
      await page.locator("body").click({ position: { x: 2, y: 2 } });
      await page.waitForTimeout(120);

      await personalSec
        .locator("form .oxd-form-actions")
        .getByRole("button", { name: /Save/i })
        .click();

      const outcome = await waitOutcome(page, personalSec);
      expect(outcome).toBe("error");

      // Safety: if somehow saved, value should not persist after reload
      if (outcome === "success") {
        await page.reload();
        await openMyInfo(page);
        await openTabByText(page, "Personal Details");
        await expect(dob).not.toHaveValue(t.dob);
      }
    });
  }
});
