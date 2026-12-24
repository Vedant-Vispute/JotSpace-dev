import { test, expect } from "@playwright/test";
import { defaults, date, add } from "../engine.ts";
test("page scrolls under sticky navigation and a lesson counts toward Today", async ({
  page,
}) => {
  const origin = "http://127.0.0.1:4321",
    today = date("Asia/Kolkata");
  const post = async (data) =>
    (
      await page.request.post(origin + "/api", { headers: { origin }, data })
    ).json();
  await post({ op: "reset" });
  await post({
    op: "plan",
    config: { ...defaults, deadline: add(today, 90), off: [] },
  });
  await page.route("**/api", (r) =>
    r.request().postDataJSON().op === "sync"
      ? post({ op: "load" }).then((json) => r.fulfill({ json }))
      : r.continue(),
  );
  await page.setViewportSize({ width: 1746, height: 808 });
  await page.goto(origin + "/#home");
  const go = (name) =>
    page.locator("nav").getByText(name, { exact: true }).click();
  for (const section of [
    "Home",
    "Today",
    "Practice",
    "Roadmap",
    "Revision",
    "Contests",
    "Progress",
    "Coach",
    "Settings",
    "Learn",
  ]) {
    await go(section);
    await expect(page.locator("main")).toHaveAttribute("data-screen", section);
    expect(
      await page.evaluate(() => [document.documentElement.scrollWidth]),
    ).toEqual([1746]);
  }
  await page.getByLabel("Bookmark lesson", { exact: true }).click();
  await page.getByText("Examples", { exact: true }).click();
  await page.getByText("Next step", { exact: true }).click();
  await expect(page.locator(".trace")).toContainText("0 + 1");
  await page.getByText("Reveal explanation").click();
  await page.evaluate(() => window.scrollTo(0, 270));
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
  expect(
    await page.locator("header").evaluate((e) => e.getBoundingClientRect().top),
  ).toBeGreaterThanOrEqual(0);
  expect(
    await page.locator("nav").evaluate((e) => e.getBoundingClientRect().top),
  ).toBeGreaterThanOrEqual(0);
  expect(
    await page
      .locator(".lessonCore")
      .evaluate((e) => getComputedStyle(e).overflowY),
  ).toBe("visible");
  await page.getByText("Mark complete", { exact: true }).click();
  await expect
    .poll(async () => (await post({ op: "load" })).days.at(-1).items[0].done)
    .toBeTruthy();
  await page.getByLabel("Search lessons").fill("binary");
  await page.locator(".pathBtn").click();
  await page.getByText("Lab", { exact: true }).click();
  await expect(page.locator(".lab")).toBeVisible();
  await go("Roadmap");
  await page.getByLabel("Jump to date").fill(add(today, 45));
  await expect(page.getByLabel("Jump to date")).toHaveValue(add(today, 45));
  await go("Today");
  await page.getByText("Start focus").click();
  await expect(page.locator(".clockFace")).toHaveText("24:59");
  await go("Learn");
  await expect(page.locator(".topClock")).toHaveText(/^24:/);
  await page.getByLabel("Search lessons").fill("complexity");
  await page.locator(".pathBtn").click();
  await expect(page.locator("iframe")).toHaveAttribute("src", /list=PL/);
  await page.getByText("Theory", { exact: true }).click();
  await page.getByText("Next step", { exact: true }).click();
  await expect(page.locator(".diagram")).toContainText("n = 2");
  await page.getByText("Languages", { exact: true }).click();
  await page.getByLabel("Study through").selectOption("4");
  await expect(page.locator(".pathPanel .pathBtn")).toHaveCount(11);
  await page.getByLabel("Programming language").selectOption("Python");
  await page.locator(".lessonTabs").getByText("Practice").click();
  await page.getByLabel("Your answer").fill("Hello");
  await page.getByText("Check answer").click();
  await expect(page.locator(".callout")).toContainText("Correct");
  await page.getByText("Save attempt").click();
  await expect(page.getByText("Last saved attempt")).toBeVisible();
});
