import { invalidLogins } from "../data/login.data";
import { expect, test } from "../fixtures";

const URL =
  "https://opensource-demo.orangehrmlive.com/web/index.php/auth/login";

test.describe("LOGIN scenarijus", () => {
  test("LOGIN_01: teisingas prisijungimas", async ({ page }) => {
    await page.goto(URL, { waitUntil: "domcontentloaded" });
    await page.getByPlaceholder("Username").fill("Admin");
    await page.getByPlaceholder("Password").fill("admin123");
    await page.getByRole("button", { name: "Login" }).click();
    await expect(page).toHaveURL(/dashboard/i);
  });

  test("LOGIN_02: blogas slaptažodis", async ({ page }) => {
    await page.goto(URL, { waitUntil: "domcontentloaded" });
    await page.getByPlaceholder("Username").fill("Admin");
    await page.getByPlaceholder("Password").fill("wrongPass!");
    await page.getByRole("button", { name: "Login" }).click();
    await expect(page.getByText(/Invalid credentials/i)).toBeVisible();
  });

  for (const d of invalidLogins) {
    test(`LOGIN_NEG: ${d.note}`, async ({ page }) => {
      await page.goto(URL, { waitUntil: "domcontentloaded" });
      await page.getByPlaceholder("Username").fill(d.u);
      await page.getByPlaceholder("Password").fill(d.p);
      await page.getByRole("button", { name: "Login" }).click();

      // Bent viena iš tipinių žinučių turi būti rodoma:
      await expect(
        page.getByText(/Invalid credentials|Required|Please|invalid/i).first()
      ).toBeVisible();
    });
  }
});
