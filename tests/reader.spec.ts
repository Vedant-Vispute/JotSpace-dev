import { test, expect } from "@playwright/test";
import { defaults, add, date } from "../engine.ts";
import { languages } from "../languages.ts";
import { chapters } from "../course.ts";
test("Read, trace and change examples in every topic and language", async ({
  page,
}) => {
  test.setTimeout(180000);
  const origin = "http://127.0.0.1:4321";
  const post = async (data) =>
    (
      await page.request.post(origin + "/api", { headers: { origin }, data })
    ).json();
  await post({ op: "reset" });
  await post({
    op: "plan",
    config: {
      ...defaults,
      track: "Competitive programming",
      spoken: "Hinglish",
      lang: "C++",
      deadline: add(date("Asia/Kolkata"), 100),
      off: [],
    },
  });
  await page.route("https://www.youtube-nocookie.com/**", (r) => r.abort());
  await page.route("**/api", (r) =>
    r.request().postDataJSON().op === "sync"
      ? post({ op: "load" }).then((json) => r.fulfill({ json }))
      : r.continue(),
  );
  await page.goto(origin + "/#learn");
  const path = page.locator(".pathPanel .pathBtn");
  const tab = async (name: string) =>
    page.locator(".lessonTabs").getByText(name, { exact: true }).click();
  const run = page.locator(".dryRun");
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await expect(path).toHaveCount(chapters.length);
  await path.first().click();
  await expect(page.locator("iframe")).toHaveAttribute(
    "src",
    /PLauivoElc3ggagradg8MfOZreCMmXMmJ-/,
  );
  await page.getByLabel("Lecture series").selectOption("1");
  await expect(page.locator("iframe")).toHaveAttribute(
    "src",
    /PLl0KD3g-oDOHpWRyyGBUJ9jmul0lUOD80/,
  );
  await page.getByLabel("Lecture series").selectOption("-1");
  await expect(page.locator("iframe")).toHaveCount(1);
  for (let i = 0; i < chapters.length; i++) {
    await path.nth(i).click();
    await tab("Theory");
    await expect(page.locator(".checkpoint")).toBeVisible();
    await expect(page.locator(".costs")).toContainText("Extra space");
    if (!i) {
      await page.locator(".checkpoint input").fill("8");
      await page.getByText("Check result", { exact: true }).click();
      await expect(page.locator(".checkpoint")).toContainText("Correct.");
    }
    await tab("Examples");
    await run.getByText("Next step").click();
    await expect(run).toContainText("Step 2");
    await page.locator(".examplePicker button").last().click();
    await expect(run).toContainText("Step 1");
    await expect(page.locator(".snippet pre")).toContainText("int main()");
    if (!i) {
      await run.getByLabel("Playback speed").selectOption("1200");
      await run.getByText("Play", { exact: true }).click();
      await expect(run).toContainText("Step 2");
      await run.getByText("Pause", { exact: true }).click();
      await run.getByLabel("Restart dry run").click();
      await expect(run).toContainText("Step 1");
    }
    await tab("Contest prep");
    await expect(page.getByText("Hint after an attempt")).toBeVisible();
  }
  await page.getByText("Languages", { exact: true }).click();
  for (const lang of languages) {
    await page.getByLabel("Programming language").selectOption(lang);
    await page.getByLabel("Study through").selectOption("4");
    for (let i = 0; i < 11; i++) {
      await path.nth(i).click();
      await tab("Examples");
      const before = await page.locator(".snippet pre").innerText();
      await page.getByText("Change one detail").click();
      expect(
        await page.locator(".snippet pre").innerText(),
        lang + i,
      ).not.toEqual(before);
      await run.getByText("Next step").click();
      await expect(run).toContainText("Step 2");
    }
  }
  expect(errors).toEqual([]);
});
