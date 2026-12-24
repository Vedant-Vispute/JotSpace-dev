import { test, expect } from "@playwright/test";
import { date, defaults, add } from "../engine.ts";
test("mixed goals survive refresh, calendar and undo, code themes persist", async ({
  page,
}) => {
  const origin = "http://127.0.0.1:4321";
  const post = async (data) =>
    (
      await page.request.post(origin + "/api", { headers: { origin }, data })
    ).json();
  await post({ op: "reset" });
  const today = date("Asia/Kolkata");
  await post({
    op: "plan",
    config: {
      ...defaults,
      deadline: add(today, 30),
      kind: "Rating",
      target: 1450,
      platform: "Codeforces",
    },
  });
  await page.route("**/api", async (route) =>
    route.request().postDataJSON().op === "sync"
      ? route.fulfill({ json: await post({ op: "load" }) })
      : route.continue(),
  );
  await page.goto(origin + "/#home");
  await page.getByText("Edit goals").click();
  const cards = page.locator(".targetCard");
  await page.getByText("Solve a set number").click();
  await cards.nth(1).getByLabel("Platform").selectOption("LeetCode");
  await cards.nth(1).getByLabel("Total problems solved").fill("200");
  for (let i = 2; i <= 3; i++) {
    await page.getByText("Prepare for a contest").click();
    const card = cards.nth(i);
    await card.getByLabel("Contest name").fill(i === 2 ? "Div 2" : "Starters");
    if (i === 3) {
      await card.getByLabel("Platform").selectOption("Other");
      await card.getByLabel("Platform name").fill("CodeChef");
    }
    await card.getByLabel("Contest date").fill(add(today, i === 2 ? 4 : 60));
  }
  await page.screenshot({ path: "test-results/mixed.png", fullPage: true });
  await page.getByRole("button", { name: "Review changes" }).click();
  await expect(page.locator(".workload")).toContainText("Starters");
  await page.getByText("Apply changes").click();
  await expect
    .poll(async () => (await post({ op: "load" })).config.goals?.length)
    .toBe(3);
  await page.goto(origin + "/#home");
  await page.reload();
  await expect(page.locator(".goal .milestones")).toContainText("CodeChef");
  await page.locator("nav").getByText("Contests").click();
  await expect(page.locator(".milestones")).toContainText("Div 2");
  await page.locator("nav").getByText("Learn").click();
  await page.getByText("Examples", { exact: true }).click();
  const code = page.locator(".snippet").first();
  await expect(code.locator(".hljs-keyword").first()).toBeVisible();
  await code.screenshot({ path: "test-results/code.png" });
  await code.getByLabel("Code theme").selectOption("Graphite");
  await page.reload();
  await expect(page.locator("iframe")).toBeVisible();
  await page.getByText("Examples", { exact: true }).click();
  await expect(code).toHaveAttribute("data-palette", "Graphite");
  await post({ op: "undo" });
  expect((await post({ op: "load" })).config.goals).toBeUndefined();
});
