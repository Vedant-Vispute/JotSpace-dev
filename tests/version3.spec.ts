import { test, expect } from "@playwright/test";
import { defaults, date, add, addMonths } from "../engine.ts";
const origin = "http://127.0.0.1:4321";
test.beforeEach(async ({ page }) => {
  const post = async (data) =>
    (
      await page.request.post(origin + "/api", { headers: { origin }, data })
    ).json();
  await post({ op: "reset" });
  await page.route("**/api", async (route) => {
    if (route.request().postDataJSON().op === "sync")
      await route.fulfill({ json: await post({ op: "load" }) });
    else await route.continue();
  });
});
test("competition goal selection has no prefilled rating", async ({ page }) => {
  await page.goto(origin);
  await page.getByText("Competitive programming", { exact: true }).click();
  await page.getByText("Continue", { exact: true }).click();
  await page.getByText("Reach a rating").click();
  await expect(page.getByLabel("Target rating")).toHaveValue("");
  await page.getByLabel("Target rating").fill("1500");
  await page.getByText("4 months", { exact: true }).click();
  await expect(page.getByLabel("Finish by")).toHaveValue(
    addMonths(date("Asia/Kolkata"), 4),
  );
  await page.waitForTimeout(300);
  await page.screenshot({ path: "test-results/goals.png", fullPage: true });
  await page.getByText("Continue", { exact: true }).click();
  await expect(page.locator(".workload")).toContainText("new problems");
});
test("practice queue persists drag, undo, independent solve and lab steps", async ({
  page,
}) => {
  const post = async (data) =>
    (
      await page.request.post(origin + "/api", { headers: { origin }, data })
    ).json();
  const old = await post({
    op: "plan",
    config: { ...defaults, off: [], deadline: add(date("Asia/Kolkata"), 90) },
  });
  await page.goto(origin + "/#practice");
  await page.getByLabel("Search practice").fill("two sum");
  await page.locator(".saveBtn").first().click();
  await page.locator(".saveBtn[aria-pressed=true]").waitFor();
  await page.getByLabel("Search practice").fill("climbing stairs");
  await page.locator(".saveBtn").first().click();
  await page.locator(".saveBtn[aria-pressed=true]").waitFor();
  await page.getByText("My queue").click();
  await expect(page.locator(".qrow")).toHaveCount(2);
  await page.waitForTimeout(350);
  const h = await page.locator(".handle").first().boundingBox();
  await page.mouse.move(h.x + 15, h.y + 20);
  await page.mouse.down();
  await page.mouse.move(h.x + 15, h.y + 110, { steps: 25 });
  await page.mouse.up();
  await expect
    .poll(async () => (await post({ op: "load" })).queue[0])
    .toBe("climbing-stairs");
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect
    .poll(async () => (await post({ op: "load" })).queue[0])
    .toBe("two-sum");
  await page.reload();
  await page.getByText("My queue").click();
  await page.getByText("Two Sum", { exact: true }).first().click();
  await page.getByRole("button", { name: "Log solve" }).click();
  await expect(page.locator(".callout").last()).toContainText("Solved");
  const after = await post({ op: "load" });
  expect(after.days).toEqual(old.days);
  expect(after.independent["two-sum"].feedback).toBe("Unaided");
  await page.getByText("Return to Practice").click();
  await page.getByText("Lab", { exact: true }).click();
  await page.getByText("Selection sort", { exact: true }).click();
  await page.getByLabel("Next step").click();
  await page.getByLabel("Next step").click();
  await expect(page.locator(".lab p")).toContainText("Swap");
});
test("personal rating preview needs approval and can undo", async ({
  page,
}) => {
  const post = async (data) =>
    (
      await page.request.post(origin + "/api", { headers: { origin }, data })
    ).json();
  const old = await post({
    op: "plan",
    config: {
      ...defaults,
      kind: "Rating",
      target: 1200,
      off: [],
      deadline: add(date("Asia/Kolkata"), 90),
    },
  });
  await page.goto(origin + "/#rating-1500-4");
  await expect(page.locator(".workload")).toContainText("1500 rating");
  expect((await post({ op: "load" })).config.target).toBe(1200);
  await page.getByText("Apply changes").click();
  await page.locator(".undo button").first().click();
  await expect
    .poll(async () => (await post({ op: "load" })).config.target)
    .toBe(1200);
  expect((await post({ op: "load" })).days).toEqual(old.days);
});
