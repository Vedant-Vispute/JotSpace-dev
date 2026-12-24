import { test, expect } from "@playwright/test";
test("first day", async ({ page }) => {
  page.on("pageerror", (e) => console.log(e.message));
  await page.goto("http://127.0.0.1:4321");
  await page.request.post("http://127.0.0.1:4321/api", {
    headers: { origin: "http://127.0.0.1:4321" },
    data: { op: "reset" },
  });
  await page.reload();
  await page.getByText("What are you preparing for?").waitFor();
  await page.screenshot({ path: "test-results/setup.png" });
  for (let i = 0; i < 12; i++) {
    if (i === 5) await page.getByText("Sun", { exact: true }).click();
    await page.locator(".primary").click();
  }
  await page.getByText("Start my plan").click();
  await page.locator(".check").first().click();
  await page.waitForSelector(".check[aria-pressed=true]");
  await page.reload();
  await expect(page.locator(".check").first()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});
