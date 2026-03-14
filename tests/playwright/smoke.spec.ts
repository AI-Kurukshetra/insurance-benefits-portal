import { test, expect } from "@playwright/test";

test("landing page loads", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /benefits/i })).toBeVisible();
});

test("plans page loads", async ({ page }) => {
  await page.goto("/plans");
  await expect(page.getByRole("heading", { name: /plans/i })).toBeVisible();
});
