import { test, expect } from "@playwright/test";
import { add, date, defaults } from "../engine.ts";
test("upgrade preserves history, supports C++ and calendar interactions", async ({
  page,
}) => {
  const origin = "http://127.0.0.1:4321";
  const post = async (data) =>
    (
      await page.request.post(origin + "/api", { headers: { origin }, data })
    ).json();
  await post({ op: "reset" });
  let today = date("Asia/Kolkata");
  let config: any = {
    ...defaults,
    lang: "Python",
    off: [],
    deadline: add(today, 90),
  };
  delete config.spoken;
  delete config.track;
  delete config.strengths;
  let old = await post({ op: "plan", config });
  old = await post({
    op: "tick",
    id: old.days[0].items[0].id,
    done: true,
    feedback: "Unaided",
    spent: 10,
  });
  await page.route("**/api", async (r) => {
    if (r.request().postDataJSON().op === "sync")
      await r.fulfill({ json: await post({ op: "load" }) });
    else await r.continue();
  });
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto(origin);
  await page.locator("nav").getByText("Settings").click();
  await page.locator(".prefs").getByText("C++", { exact: true }).click();
  await page.locator(".prefs").getByText("Hinglish", { exact: true }).click();
  await page.getByText("Review preferences").click();
  await page.getByText("Apply changes").click();
  await page.locator(".hero").waitFor();
  const changed = await post({ op: "load" });
  expect(changed.days).toEqual(old.days);
  expect(changed.config.lang).toBe("C++");
  expect(changed.config.spoken).toBe("Hinglish");
  await page.locator("nav").getByText("Learn").click();
  await page.getByText("Examples", { exact: true }).click();
  await expect(page.locator("pre").first()).toContainText("int main()");
  await page.locator("nav").getByText("Roadmap").click();
  await page.locator(".dateTile.now").hover();
  await expect(page.locator(".flyout")).toBeVisible();
  await page.waitForTimeout(420);
  await page.screenshot({ path: "test-results/hover.png" });
  await page.getByLabel("Next month").click();
  const tile = page.locator(".box:not(.outside) .dateTile").nth(4);
  await tile.focus();
  await expect(page.locator(".flyout")).toBeVisible();
  await tile.click();
  await expect(tile).toHaveAttribute("aria-pressed", "true");
  await page.getByText("Make this a rest day").click();
  await page.getByText("Apply changes").click();
  await page.locator(".hero").waitFor();
  const after = await post({ op: "load" });
  expect(after.days).toEqual(old.days);
  expect(after.config.breaks).toHaveLength(1);
});
test("returning learner can review and cancel a rebuild without replacing their plan", async ({
  page,
}) => {
  const origin = "http://127.0.0.1:4321";
  const post = async (data) =>
    (
      await page.request.post(origin + "/api", { headers: { origin }, data })
    ).json();
  await post({ op: "reset" });
  const before = await post({
    op: "plan",
    config: { ...defaults, off: [], deadline: add(date("Asia/Kolkata"), 60) },
  });
  await page.goto(origin + "/#settings");
  await page.getByRole("button", { name: "Rebuild plan" }).click();
  for (let n = 0; n < 5; n++) {
    if (n === 3) await page.getByText("Hindi", { exact: true }).click();
    if (n === 4) await page.getByLabel("First programs 2 stars").click();
    await page.locator("article .primary").click();
  }
  await page.locator("article .primary").click();
  await expect(
    page.getByRole("heading", { name: "Review changes" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  expect((await post({ op: "load" })).config).toEqual(before.config);
});
