import { test, expect } from "@playwright/test";

test("home renders brand and record CTA", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Idea Intelligence")).toBeVisible();
  await expect(page.getByRole("link", { name: /Quick Record|Record/i }).first()).toBeVisible();
});

test("settings page loads", async ({ page }) => {
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
});
