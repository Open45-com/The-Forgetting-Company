import { test, expect } from "@playwright/test";
test("rehearse, repair, retry, compare with control and restore", async ({
  page,
}) => {
  await page.goto("/");
  const click = (name) => page.getByRole("button", { name }).click();
  await click(/renewal date/);
  await expect(page.getByRole("alert")).toBeVisible();
  await click(/Invoice and account/);
  await click(/Ask for help/);
  await click(/Record blocked/);
  await click(/Create linked sample/);
  await expect(page.getByText(/OPS-249 relates/)).toBeVisible();
  await click(/Insert sample/);
  await click(/Save and retry/);
  await click(/Invoice and account/);
  await click(/Finance Ops → Billing/);
  await click(/Approval link and credit/);
  await expect(page.locator(".score")).toContainText("1 → 0");
  await click(/View documented control/);
  await click(/Invoice and account/);
  await click(/Finance Ops → Billing/);
  await click(/Approval link and credit/);
  await page.reload();
  await expect(page.getByText("Handover complete")).toBeVisible();
  await click(/View leave rehearsal/);
  await expect(page.locator(".score")).toContainText("1 → 0");
  await click(/Run again/);
  await expect(page.getByText(/route is unrecorded/)).toBeVisible();
});
test("phone layout, edit, isolated Jira and reset", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByText("Edit scenario").click();
  await page.getByLabel("Backup", { exact: true }).fill("Alex Smith");
  await page.getByText("Save and restart").click();
  await expect(page.getByText("Alex Smith")).toBeVisible();
  expect(
    await page.evaluate(() => document.body.scrollWidth),
  ).toBeLessThanOrEqual(375);
  await page.getByRole("button", { name: "Jira" }).click();
  await expect(page.getByText("Open inside Jira")).toBeVisible();
  await page.getByText("Sample mode").click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByText("Reset", { exact: true }).click();
  await expect(page.getByText("Leo Park")).toBeVisible();
});
