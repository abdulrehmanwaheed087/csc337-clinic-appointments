import { expect, test } from "@playwright/test";

test("student1 books an available slot and sees it on the dashboard", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Log in" }).click();
  await page.getByLabel("Username").fill("student1");
  await page.getByLabel("Password").fill("pass1234");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("heading", { name: "My appointments" })).toBeVisible();

  // Ask the API for a slot that is open right now, so every run uses a fresh one.
  const [slot] = await page.evaluate(async () => {
    const res = await fetch("/api/v1/resources?availability=AVAILABLE&limit=1");
    return (await res.json()).data;
  });
  expect(slot, "the database needs at least one open slot").toBeTruthy();

  await page.getByRole("link", { name: "Clinic slots" }).click();
  await expect(page).toHaveURL(/\/resources$/);
  await page.getByLabel("Search by clinic or doctor").fill(slot.doctorName);
  const link = page.locator(`a[href="/resources/${slot.id}"]`);
  const next = page.getByRole("button", { name: "Next" });
  await expect(page.getByTestId("slot-card").filter({ hasNotText: slot.doctorName })).toHaveCount(0);
  while (!(await link.isVisible()) && (await next.isEnabled())) {
    const label = await page.getByText(/^Page \d+ of/).textContent();
    await next.click();
    await expect(page.getByText(label!)).toHaveCount(0);
  }
  await link.click();

  await page.getByRole("button", { name: "Book this slot" }).click();
  await expect(page.getByText("Appointment booked.")).toBeVisible();

  await page.getByRole("link", { name: "View my appointments" }).click();
  await expect(page.locator(`[data-testid="appointment"][data-slot-id="${slot.id}"]`)).toContainText("Pending");
});
